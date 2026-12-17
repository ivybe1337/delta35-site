const actions = ["Vek", "Tav"];
const rings = ["○", "◐", "●", "◑"];
const seals = ["◇", "◈", "◆"];

const worlds = [
  { name: "Find the rule", start: [0, 0], target: [2, 1], budget: 8, direction: 1 },
  { name: "Recover after drift", start: [0, 0], target: [2, 1], budget: 8, direction: -1 },
];

function transition(world, [ring, seal], action) {
  if (action === "Vek") return [(ring + 1) % rings.length, seal];
  if (action === "Tav") {
    return [ring, (seal + world.direction * ring + seals.length) % seals.length];
  }
  throw new RangeError("Unknown action");
}

function matches(a, b) {
  return a.every((value, index) => value === b[index]);
}

function shortest(world) {
  const queue = [[world.start, 0]];
  const seen = new Set([String(world.start)]);
  for (const [state, distance] of queue) {
    if (matches(state, world.target)) return distance;
    for (const action of actions) {
      const next = transition(world, state, action);
      if (seen.has(String(next))) continue;
      seen.add(String(next));
      queue.push([next, distance + 1]);
    }
  }
  throw new Error("Unreachable preview goal");
}

export function start(index = 0) {
  const world = worlds[index];
  return { index, state: [...world.start], events: [], result: null };
}

export function step(run, action) {
  const world = worlds[run.index];
  if (run.result || run.events.length >= world.budget || !actions.includes(action)) return run;
  const after = transition(world, run.state, action);
  return {
    ...run,
    state: after,
    events: [...run.events, { action, before: run.state, after }],
  };
}

export function finish(run) {
  if (run.result) return run;
  const world = worlds[run.index];
  const passed = matches(run.state, world.target);
  const optimal = shortest(world);
  return {
    ...run,
    result: { passed, optimal, efficiency: passed ? Math.min(1, optimal / run.events.length) : 0 },
  };
}

if (typeof document !== "undefined" && document.querySelector("[data-preview]")) {
  mount();
}

function mount() {
  const get = (id) => document.getElementById(id);
  const moves = [...document.querySelectorAll("[data-action]")];
  const log = get("log");
  let run = start();

  function glyphs(container, state) {
    const [ring, seal] = state;
    container.querySelector("[data-ring]").textContent = rings[ring];
    container.querySelector("[data-seal]").textContent = seals[seal];
    container.querySelector("[data-ring-name]").textContent = ring + 1;
    container.querySelector("[data-seal-name]").textContent = seal + 1;
  }

  function render() {
    const world = worlds[run.index];
    const remaining = world.budget - run.events.length;
    const ready = matches(run.state, world.target);
    get("field").textContent = world.name;
    get("drift").hidden = run.index === 0;
    get("budget").textContent = remaining + " / " + world.budget + " actions left";
    glyphs(get("observed"), run.state);
    glyphs(get("target"), world.target);
    get("observed").dataset.match = ready;
    moves.forEach((button) => { button.disabled = !!run.result || remaining === 0; });
    get("finish").disabled = !!run.result;
    get("finish").textContent = ready ? "Finish round" : "End round";
    get("next").hidden = run.index !== 0 || !run.result?.passed;
    get("explanation").hidden = !run.result;
    get("explanation").open = false;
    get("why").textContent = run.index === 0
      ? "Compare the effects of the same control in two different states. What else changed between those moves?"
      : "Which previous observation no longer fits? Use the evidence log to find the first unexpected change.";

    const status = get("status");
    status.dataset.tone = run.result ? (run.result.passed ? "pass" : "fail") : "";
    if (run.result) {
      const { passed, optimal, efficiency } = run.result;
      status.textContent = (passed ? "Passed. " : "Failed. The target was not matched. ") +
        run.events.length + " actions used · " + optimal + " shortest · " +
        Math.round(efficiency * 100) + "% preview efficiency.";
    } else if (ready) {
      status.textContent = "Target matched. Finish the round to lock in your result.";
    } else if (!remaining) {
      status.textContent = "Budget exhausted. End the round to record the result.";
    } else {
      const last = run.events.at(-1);
      status.textContent = last
        ? last.action + " returned Ring " + (last.after[0] + 1) + ", Seal " + (last.after[1] + 1) + "."
        : "Choose a move, then compare the observed symbols with the target.";
    }

    log.replaceChildren();
    for (const { action, before, after } of run.events) {
      const item = document.createElement("li");
      const name = document.createElement("strong");
      name.textContent = action;
      const changes = ["Ring", "Seal"].flatMap((slot, i) =>
        before[i] === after[i] ? [] : [slot + " " + (before[i] + 1) + " → " + (after[i] + 1)]);
      item.append(name, changes.length ? changes.join(" · ") : "No visible change");
      log.append(item);
    }
    get("empty-log").hidden = run.events.length !== 0;
  }

  moves.forEach((button) => button.addEventListener("click", () => {
    run = step(run, button.dataset.action);
    render();
    if (button.disabled) get("finish").focus();
  }));
  get("finish").addEventListener("click", () => {
    run = finish(run);
    render();
    get(get("next").hidden ? "reset" : "next").focus();
  });
  get("reset").addEventListener("click", () => {
    run = start(run.index);
    render();
    moves[0].focus();
  });
  get("next").addEventListener("click", () => {
    run = start(1);
    render();
    moves[0].focus();
  });
  render();
  get("loading").hidden = true;
  get("console").hidden = false;
}
