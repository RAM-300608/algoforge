"""Built-in algorithms in Python, instrumented for counting. No user code ever runs here."""
import random, statistics, time, tracemalloc

class Counter:
    def __init__(self):
        self.comparisons = self.swaps = self.writes = self.iterations = 0
    def greater(self, x, y):
        self.comparisons += 1
        return x > y
    def swap(self, a, i, j):
        self.swaps += 1
        a[i], a[j] = a[j], a[i]

def bubble(a, t, c):
    for end in range(len(a) - 1, 0, -1):
        moved = False
        for i in range(end):
            c.iterations += 1
            if c.greater(a[i], a[i + 1]):
                c.swap(a, i, i + 1); moved = True
        if not moved: return

def selection(a, t, c):
    for i in range(len(a) - 1):
        low = i
        for j in range(i + 1, len(a)):
            c.iterations += 1
            if c.greater(a[low], a[j]): low = j
        if low != i: c.swap(a, i, low)

def insertion(a, t, c):
    for i in range(1, len(a)):
        j = i
        while j and c.greater(a[j - 1], a[j]):
            c.iterations += 1
            c.swap(a, j - 1, j); j -= 1

def merge(a, t, c):
    if len(a) < 2: return
    left, right = a[:len(a) // 2], a[len(a) // 2:]
    merge(left, t, c); merge(right, t, c)
    i = j = 0
    for k in range(len(a)):
        c.iterations += 1
        if i < len(left) and (j >= len(right) or not c.greater(left[i], right[j])):
            a[k] = left[i]; i += 1
        else:
            a[k] = right[j]; j += 1
        c.writes += 1

def quick(a, t, c):
    todo = [(0, len(a) - 1)]
    while todo:
        lo, hi = todo.pop()
        if lo >= hi: continue
        c.swap(a, (lo + hi) // 2, hi)
        p = lo
        for i in range(lo, hi):
            c.iterations += 1
            if c.greater(a[hi], a[i]):
                c.swap(a, i, p); p += 1
        c.swap(a, p, hi)
        todo += [(lo, p - 1), (p + 1, hi)]

def heap(a, t, c):
    def sink(i, size):
        while 2 * i + 1 < size:
            c.iterations += 1
            child = 2 * i + 1
            if child + 1 < size and c.greater(a[child + 1], a[child]): child += 1
            if not c.greater(a[child], a[i]): return
            c.swap(a, i, child); i = child
    for i in range(len(a) // 2 - 1, -1, -1): sink(i, len(a))
    for end in range(len(a) - 1, 0, -1):
        c.swap(a, 0, end); sink(0, end)

def linear(a, t, c):
    for i, x in enumerate(a):
        c.iterations += 1; c.comparisons += 1
        if x == t: return i
    return -1

def binary(a, t, c):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        m = (lo + hi) // 2
        c.iterations += 1; c.comparisons += 1
        if a[m] == t: return m
        if c.greater(t, a[m]): lo = m + 1
        else: hi = m - 1
    return -1

def jump(a, t, c):
    step, start = max(1, int(len(a) ** 0.5)), 0
    while start < len(a) and c.greater(t, a[min(start + step, len(a)) - 1]):
        c.iterations += 1; start += step
    found = linear(a[start:start + step], t, c)
    return -1 if found < 0 else start + found

def interpolation(a, t, c):
    lo, hi = 0, len(a) - 1
    while lo <= hi and a[lo] <= t <= a[hi]:
        m = lo if a[hi] == a[lo] else lo + (t - a[lo]) * (hi - lo) // (a[hi] - a[lo])
        c.iterations += 1; c.comparisons += 1
        if a[m] == t: return m
        if c.greater(t, a[m]): lo = m + 1
        else: hi = m - 1
    return -1

ALGORITHMS = {f.__name__: f for f in (bubble, selection, insertion, merge, quick, heap, linear, binary, jump, interpolation)}
SIZES = (100, 500, 1000, 5000, 10000)

def make_data(n, pattern):
    rng = random.Random(n)  # seeded, so every algorithm gets the same data
    data = [rng.randrange(5 if pattern == "duplicates" else 10 * n) for _ in range(n)]
    if pattern in ("sorted", "reversed"): data.sort(reverse=pattern == "reversed")
    return data

def measure(name, n, pattern, runs):
    run, data = ALGORITHMS[name], make_data(n, pattern)
    target = data[-1]
    if name in ("binary", "jump", "interpolation"): data.sort()
    times = []
    for _ in range(runs):
        copy, counter = data[:], Counter()
        start = time.perf_counter()
        run(copy, target, counter)
        times.append((time.perf_counter() - start) * 1000)
    copy, counter = data[:], Counter()
    tracemalloc.start()  # measured separately because tracing slows the code
    run(copy, target, counter)
    peak = tracemalloc.get_traced_memory()[1]
    tracemalloc.stop()
    return {"algorithm": name, "n": n, "ms": round(statistics.median(times), 4), "memory_kb": round(peak / 1024, 2), **vars(counter)}

def too_slow(name, n, pattern):
    quadratic = name in ("bubble", "selection", "insertion") or (name == "quick" and pattern == "duplicates")
    return quadratic and n > 1000
