import { optimize } from "svgo";
import { expect, it } from "vitest";

it("keeps SVGO stylesheet inlining working with Astro's patched selector engine", () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg"><style>g&gt;path.accent{fill:#f00}</style><g><path class="accent" d="M0 0h8v8z"/><path class="muted" d="M0 0h4v4z"/></g></svg>';
  const { data } = optimize(svg, { plugins: ["inlineStyles"] });
  expect(data).not.toContain("<style>");
  expect(data).toContain('<path d="M0 0h8v8z" style="fill:#f00"/>');
  expect(data).toContain('<path class="muted" d="M0 0h4v4z"/>');
});
