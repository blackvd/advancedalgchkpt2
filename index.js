const tasks = [
  { start: 1, end: 3 },
  { start: 2, end: 5 },
  { start: 4, end: 6 },
  { start: 6, end: 7 },
  { start: 5, end: 9 },
  { start: 8, end: 10 }
];

function areCompatible(selectedTasks) {
  const sorted = [...selectedTasks].sort((a, b) => a.start - b.start);

  for (let i = 1; i < sorted.length; i += 1) {
    if (sorted[i].start < sorted[i - 1].end) {
      return false;
    }
  }

  return true;
}

// Brute-force: try all subsets and keep the largest valid one.
function selectTasksBruteForce(allTasks) {
  if (allTasks.length > 25) {
    throw new Error(
      "Brute-force is exponential and is not feasible for inputs larger than 25 tasks."
    );
  }

  let best = [];
  const n = allTasks.length;

  function backtrack(index, current) {
    if (index === n) {
      if (areCompatible(current) && current.length > best.length) {
        best = [...current];
      }
      return;
    }

    backtrack(index + 1, current);

    current.push(allTasks[index]);
    backtrack(index + 1, current);
    current.pop();
  }

  backtrack(0, []);
  return best.sort((a, b) => a.end - b.end);
}

// Greedy: always take the task that finishes earliest.
function selectTasksGreedy(allTasks) {
  const sorted = [...allTasks].sort((a, b) => a.end - b.end);
  const selected = [];
  let lastEnd = -Infinity;

  for (const task of sorted) {
    if (task.start >= lastEnd) {
      selected.push(task);
      lastEnd = task.end;
    }
  }

  return selected;
}

function sameSelection(a, b) {
  if (a.length !== b.length) {
    return false;
  }

  const normalize = (arr) =>
    [...arr]
      .sort((x, y) => x.start - y.start || x.end - y.end)
      .map((t) => `${t.start}-${t.end}`)
      .join("|");

  return normalize(a) === normalize(b);
}

function generateRandomTasks(count, maxStart = 100000, maxDuration = 30) {
  const generated = [];

  for (let i = 0; i < count; i += 1) {
    const start = Math.floor(Math.random() * maxStart);
    const duration = 1 + Math.floor(Math.random() * maxDuration);
    generated.push({ start, end: start + duration });
  }

  return generated;
}

function timeInMs(fn) {
  const start = performance.now();
  const result = fn();
  const end = performance.now();

  return { result, ms: end - start };
}

const bruteForceSample = timeInMs(() => selectTasksBruteForce(tasks));
const greedySample = timeInMs(() => selectTasksGreedy(tasks));
const matchesOnSample = sameSelection(bruteForceSample.result, greedySample.result);

console.log("Sample input validation");
console.log("Brute-force result:", bruteForceSample.result);
console.log("Greedy result:", greedySample.result);
console.log("Same result:", matchesOnSample);
console.log(`Brute-force time (sample): ${bruteForceSample.ms.toFixed(3)} ms`);
console.log(`Greedy time (sample): ${greedySample.ms.toFixed(3)} ms`);
console.log("");

const largeTasks = generateRandomTasks(10000);
const greedyLarge = timeInMs(() => selectTasksGreedy(largeTasks));

console.log("Large input benchmark (10,000 random tasks)");
console.log(`Greedy time: ${greedyLarge.ms.toFixed(3)} ms`);
console.log(`Greedy selected count: ${greedyLarge.result.length}`);

const bruteForceLargeStart = performance.now();
try {
  selectTasksBruteForce(largeTasks);
} catch (error) {
  const bruteForceLargeEnd = performance.now();
  console.log(
    `Brute-force on 10,000 tasks: stopped in ${(bruteForceLargeEnd - bruteForceLargeStart).toFixed(3)} ms`
  );
  console.log(`Reason: ${error.message}`);
}

/**
 * For large inputs, the greedy algorithm is much faster because it mainly sorts once and then scans linearly (O(n log n)), while brute force explores all subsets (O(2^n)), which becomes impractical very quickly. Greedy is also easier to maintain and scale in practice: the logic is shorter, predictable, and works efficiently as data grows, whereas brute force needs safeguards and is mostly useful for tiny inputs or correctness checks. For memory, greedy typically uses less overhead (sorted copy + selected list), while brute force uses recursive calls and potentially many intermediate combinations, so its practical memory pressure grows much more as input size increases.
 */

/**
 * Use the greedy algorithm in the final system. It gives the best balance of performance, clarity, and production readiness: it is efficient for large datasets (O(n log n)), simple to read and maintain, and directly matches real scheduling workloads where fast decisions are required. Keep brute force only as a secondary tool for small inputs (for example, test validation, teaching, or proving correctness on tiny datasets), because it guarantees optimality but does not scale due to exponential time and higher practical memory cost from recursive exploration.
 */