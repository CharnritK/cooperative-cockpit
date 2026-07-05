import { expect, test } from "@playwright/test";
import path from "node:path";
import { pathToFileURL } from "node:url";

const staticMvpUrl = pathToFileURL(path.resolve(process.cwd(), "apps/static-mvp/index.html")).href;

const routeExpectations = [
  {
    key: "landing",
    texts: ["OpenClaw Cooperative Cockpit", "Continue to local demo", "First time here? Start with the local demo.", "the linked object map from requirements down to tasks"],
  },
  {
    key: "demo-entry",
    texts: ["Static Demo Entry", "No real login", "local/static/mock-only"],
  },
  {
    key: "project-hub",
    texts: ["Project Hub", "OpenClaw Cooperative Cockpit", "Mock last edited"],
  },
  {
    key: "project-init",
    texts: ["Project Initialize", "Static mock transcript", "No AI execution"],
  },
  {
    key: "home",
    texts: ["Project Overview", "Work Packet", "Handoff Packet"],
  },
  {
    key: "workbench",
    texts: ["Workbench", "Context", "SpecGraph", "Handoff Gates"],
  },
  {
    key: "spec-builder",
    texts: ["Controlled Build Specification", "Global handoff gates", "Prepare handoff"],
  },
  {
    key: "review-runs",
    texts: ["Review Runs", "Inspect-only", "browser state only"],
  },
  {
    key: "preview",
    texts: ["Preview — UI / HTML Viewer", "Static local preview", "View gated preview"],
  },
  {
    key: "decisions",
    texts: ["Decisions", "D-005 governance checkpoint", "Needs Point lock"],
  },
  {
    key: "trace",
    texts: ["Trace & Evidence", "Artifact Reference", "Handoff readiness waits"],
  },
  {
    key: "rules",
    texts: ["Rules & Scope", "Protected surfaces", "Review Gate Summary"],
  },
];

const forbiddenVisibleLabels = [
  "Handoff only",
  "Handoff-only",
  "handoff_only",
  "Repo-write surfaces",
  "packet exports",
  "final export manifest",
  "AI suggested",
  "Assistant notes",
  "Assistant transcript",
  "Review complete",
  "Runtime mutation",
];

test.describe("static MVP v1 smoke", () => {
  async function getWorkbenchSpaceMetrics(page) {
    return page.evaluate(() => {
      const rectFor = (selector) => {
        const element = document.querySelector(selector);
        if (!element) return null;
        const rect = element.getBoundingClientRect();
        return {
          width: Math.round(rect.width),
          height: Math.round(rect.height),
          left: Math.round(rect.left),
          top: Math.round(rect.top),
        };
      };
      const displayFor = (selector) => {
        const element = document.querySelector(selector);
        return element ? getComputedStyle(element).display : null;
      };

      return {
        canvas: rectFor(".canvas-viewport"),
        nodeCanvas: rectFor(".node-canvas"),
        shellClasses: Array.from(document.querySelector("#app-shell")?.classList || []),
        outlineDisplay: displayFor(".object-outline"),
        editorDisplay: displayFor(".object-editor-panel"),
        macroDisplay: displayFor(".workbench-macro-layers"),
        dockDisplay: displayFor(".workbench-dock"),
        railVisibility: getComputedStyle(document.querySelector(".left-rail")).visibility,
        maxPressed: document.querySelector("#toggle-workbench-max-canvas")?.getAttribute("aria-pressed"),
        railPressed: document.querySelector("#toggle-workbench-rail")?.getAttribute("aria-pressed"),
        explorerPressed: document.querySelector("#toggle-workbench-explorer")?.getAttribute("aria-pressed"),
        editorPressed: document.querySelector("#toggle-workbench-inspector-panel")?.getAttribute("aria-pressed"),
        preserved: {
          selectedNodeId: window.appState.selectedNodeId,
          viewMode: window.appState.viewMode,
          focusLens: window.appState.focusLens,
          rightPanelTab: window.appState.rightPanelTab,
          canvasViewport: { ...window.appState.canvasViewport },
        },
      };
    });
  }

  test("all twelve routes preserve local-only handoff boundaries", async ({ page }) => {
    const remoteRequests = [];
    page.on("request", (request) => {
      if (/^https?:\/\//.test(request.url())) {
        remoteRequests.push(request.url());
      }
    });

    await page.goto(staticMvpUrl);
    await page.waitForFunction(() => typeof window.navigate === "function" && Boolean(window.appState));

    const navRoutes = await page.locator(".nav-item[data-page]").evaluateAll((items) => (
      items.map((item) => item.dataset.page)
    ));
    expect(navRoutes).toEqual(routeExpectations.map((route) => route.key));

    for (const route of routeExpectations) {
      await page.evaluate((routeKey) => window.navigate(routeKey), route.key);
      await expect(page.locator("#main-content")).toBeVisible();
      for (const text of route.texts) {
        await expect(page.locator("#main-content")).toContainText(text);
      }
      await expect(page.locator('.top-right [data-action="handoff"]')).toBeEnabled();
      await expect(page.locator('.top-right [data-action="handoff"]')).toHaveAttribute("data-gate-state", "blocked");
      await expect.poll(async () => page.evaluate(() => window.appState.handoffReady)).toBe(false);
      for (const label of forbiddenVisibleLabels) {
        await expect(page.locator("body")).not.toContainText(label);
      }
    }

    await page.evaluate(() => window.navigate("demo-entry"));
    await expect(page.locator("#main-content")).toContainText("does not authenticate");
    await expect(page.locator("#main-content")).toContainText("call APIs");
    await expect(page.locator("#main-content")).toContainText("run models");
    await expect(page.locator("#main-content")).toContainText("write files");

    await page.evaluate(() => window.navigate("workbench"));
    await page.getByRole("tab", { name: "Copilot" }).click();
    await expect(page.locator(".object-editor-panel")).toContainText("Mock local copilot");
    await expect(page.locator(".object-editor-panel")).toContainText("No AI calls. No backend. No files written.");
    await expect(page.locator('.workbench-macro-layer[data-macro-layer="specgraph"]')).toContainText("unresolved");
    await expect(page.locator('.workbench-macro-layer[data-macro-layer="handoff-gates"]')).toContainText("open");
    await expect(page.locator(".workbench-macro-layers")).not.toContainText("Unavailable");

    expect(remoteRequests).toEqual([]);
  });

  test("blocked Handoff controls explain the readiness gate instead of doing nothing", async ({ page }) => {
    await page.goto(staticMvpUrl);
    await page.waitForFunction(() => typeof window.navigate === "function" && Boolean(window.appState));
    await page.evaluate(() => window.navigate("workbench"));

    const handoffButton = page.locator('.top-right [data-action="handoff"]');
    await expect(handoffButton).toBeEnabled();
    await expect(handoffButton).toHaveAttribute("data-gate-state", "blocked");

    await handoffButton.click();

    await expect(page.locator("#main-content")).toContainText("Preview — UI / HTML Viewer");
    await expect(page.locator("#main-content")).toContainText("Open readiness items");
    await expect(page.locator(".toast-container")).toContainText("Handoff is gated");
    await expect.poll(async () => page.evaluate(() => window.appState.handoffReady)).toBe(false);

    await page.evaluate(() => window.navigate("spec-builder"));
    const prepareHandoffButton = page.getByRole("button", { name: "Prepare handoff" });
    await expect(prepareHandoffButton).toBeEnabled();
    await expect(prepareHandoffButton).toHaveAttribute("data-gate-state", "blocked");

    await prepareHandoffButton.click();

    await expect(page.locator("#main-content")).toContainText("Preview — UI / HTML Viewer");
    await expect(page.locator("#main-content")).toContainText("Open readiness items");
    await expect(page.locator(".toast-container")).toContainText("Handoff is gated");
    await expect.poll(async () => page.evaluate(() => window.appState.handoffReady)).toBe(false);
  });

  test("ready Handoff remains a local preview when browser state is artificially cleared", async ({ page }) => {
    const remoteRequests = [];
    page.on("request", (request) => {
      if (/^https?:\/\//.test(request.url())) {
        remoteRequests.push(request.url());
      }
    });

    await page.goto(staticMvpUrl);
    await page.waitForFunction(() => typeof window.navigate === "function" && Boolean(window.appState));
    await page.evaluate(() => {
      window.appState.specFields.forEach((field) => {
        field.status = "locked";
        if (!Array.isArray(field.evidenceIds)) field.evidenceIds = [];
        if (!window.appState.traceLinks.some((link) => link.target === field.id)) {
          window.appState.traceLinks.push({
            source: "test-local-readiness",
            target: field.id,
            type: "test-only",
          });
        }
      });
      window.appState.decisions.forEach((decision) => {
        decision.status = "locked";
        decision.chosenOption = decision.chosenOption || decision.options?.[0] || "locked";
      });
      window.appState.evidenceItems.forEach((item) => {
        if (item.requiredForHandoff) item.status = "attached";
      });
      window.appState.reviewBlockersAcknowledged = true;
      window.appState.evidenceReviewed = true;
      window.appState.specValidated = true;
      window.appState.handoffReady = true;
      window.renderPage(window.appState.currentPage);
    });

    await expect(page.locator('.top-right [data-action="handoff"]')).toHaveAttribute("data-gate-state", "ready");
    await expect.poll(async () => page.evaluate(() => window.getReadinessSummary().ready)).toBe(true);

    await page.locator('.top-right [data-action="handoff"]').click();

    await expect(page.locator("#main-content")).toContainText("Preview — UI / HTML Viewer");
    await expect(page.locator("#main-content")).toContainText("Static local preview / COCKPIT-MVP-021");
    await expect(page.locator("#main-content")).toContainText("Ready locally");
    await expect(page.locator("#main-content")).toContainText("No open readiness items");
    await page.getByRole("button", { name: "View gated preview" }).click();
    await expect(page.locator(".toast-container")).toContainText("Preview only. No file output, repository change, or runtime action occurs.");
    await expect(page.locator("#main-content")).not.toContainText("Product acceptance status: accepted");
    await expect.poll(async () => page.evaluate(() => window.appState.handoffReady)).toBe(true);
    expect(remoteRequests).toEqual([]);
  });

  test("Fable advisory UI guardrails stay visible and accessible", async ({ page }) => {
    await page.goto(staticMvpUrl);
    await page.waitForFunction(() => typeof window.navigate === "function" && Boolean(window.appState));

    const expectedNavLabels = {
      landing: "Landing",
      "demo-entry": "Demo Entry",
      "project-hub": "Project Hub",
      "project-init": "Initialize",
      home: "Home",
      workbench: "Workbench",
      "spec-builder": "Spec Builder",
      "review-runs": "Review Runs",
      preview: "Preview",
      decisions: "Decisions",
      trace: "Trace & Evidence",
      rules: "Rules & Scope",
    };

    const navMeta = await page.locator(".nav-item[data-page]").evaluateAll((items) => (
      items.map((item) => ({
        page: item.dataset.page,
        label: item.getAttribute("aria-label"),
        title: item.getAttribute("title"),
      }))
    ));
    for (const item of navMeta) {
      expect(item.label).toBe(expectedNavLabels[item.page]);
      expect(item.title).toBe(expectedNavLabels[item.page]);
    }

    await expect(page.locator('.top-right [data-action="checklist"]')).toBeHidden();
    await expect(page.locator(".rail-progress")).toBeHidden();

    await page.evaluate(() => window.navigate("demo-entry"));
    await expect(page.locator('.top-right [data-action="checklist"]')).toBeHidden();
    await expect(page.locator(".rail-progress")).toBeHidden();

    await page.evaluate(() => window.navigate("project-hub"));
    await expect(page.locator('.top-right [data-action="checklist"]')).toBeVisible();

    await page.setViewportSize({ width: 720, height: 820 });
    await page.evaluate(() => window.navigate("workbench"));
    await page.locator('.nav-item[data-page="workbench"]').focus();
    await expect.poll(async () => page.locator('.nav-item[data-page="workbench"] span:not(.nav-icon)').evaluate((element) => (
      Number(window.getComputedStyle(element).opacity)
    ))).toBeGreaterThan(0.9);
  });

  test("Workbench validation clears the same local validation gate as Spec Builder", async ({ page }) => {
    await page.goto(staticMvpUrl);
    await page.waitForFunction(() => typeof window.navigate === "function" && Boolean(window.appState));
    await page.evaluate(() => {
      window.appState.specFields.forEach((field) => {
        if (["acceptance-criteria", "validation-method"].includes(field.id)) {
          field.value = field.value || field.suggestion || "Local static answer";
          field.status = "locked";
        }
      });
      window.appState.decisions.forEach((decision) => {
        decision.status = "locked";
        decision.chosenOption = decision.chosenOption || decision.options?.[0] || "locked";
      });
      window.appState.evidenceItems.forEach((item) => {
        if (item.requiredForHandoff) item.status = "attached";
      });
      window.appState.evidenceReviewed = true;
      window.appState.reviewBlockersAcknowledged = true;
      window.appState.specValidated = false;
      window.updateHandoffReadiness();
      window.navigate("workbench");
    });

    await expect.poll(async () => page.evaluate(() => window.getReadinessSummary().validationBlocked)).toBe(true);
    await expect.poll(async () => page.evaluate(() => window.appState.handoffReady)).toBe(false);

    await page.getByRole("button", { name: "Validate artifacts locally" }).click();

    await expect(page.locator(".toast-container")).toContainText("spec artifacts validated locally");
    await expect.poll(async () => page.evaluate(() => window.appState.specValidated)).toBe(true);
    await expect.poll(async () => page.evaluate(() => window.appState.handoffReady)).toBe(true);
    await expect(page.locator('.top-right [data-action="handoff"]')).toHaveAttribute("data-gate-state", "ready");
  });

  test("workbench space controls expand the canvas and remain scoped to Workbench", async ({ page }, testInfo) => {
    const remoteRequests = [];
    page.on("request", (request) => {
      if (/^https?:\/\//.test(request.url())) {
        remoteRequests.push(request.url());
      }
    });

    await page.goto(staticMvpUrl);
    await page.waitForFunction(() => typeof window.navigate === "function" && Boolean(window.appState));
    await page.evaluate(() => {
      window.navigate("workbench");
      window.appState.selectedNodeId = "arch-1";
      window.appState.focusLens = "code_review_lens";
      window.appState.rightPanelTab = "trace";
      window.appState.canvasViewport = { scale: 0.64, x: 48, y: 52 };
      window.renderPage("workbench");
    });

    await expect(page.locator("#toggle-workbench-max-canvas")).toBeVisible();
    await expect(page.locator("#toggle-workbench-rail")).toBeVisible();
    await expect(page.locator("#toggle-workbench-explorer")).toBeVisible();
    await expect(page.locator("#toggle-workbench-inspector-panel")).toBeVisible();
    await expect(page.locator(".object-outline")).toBeVisible();
    await expect(page.locator(".object-editor-panel")).toBeVisible();
    await expect(page.locator(".workbench-macro-layers")).toBeVisible();
    await expect(page.locator(".workbench-dock")).toBeVisible();

    const base = await getWorkbenchSpaceMetrics(page);
    expect(base.shellClasses).toContain("workbench-focus-mode");
    expect(base.maxPressed).toBe("false");
    expect(base.railPressed).toBe("false");
    expect(base.explorerPressed).toBe("false");
    expect(base.editorPressed).toBe("false");

    await page.locator("#toggle-workbench-rail").click();
    await expect(page.locator("#app-shell")).toHaveClass(/workbench-rail-collapsed/);
    await expect(page.locator(".left-rail")).toBeHidden();
    await expect(page.locator("#toggle-workbench-rail")).toHaveAttribute("aria-pressed", "true");
    const railCollapsed = await getWorkbenchSpaceMetrics(page);
    expect(railCollapsed.outlineDisplay).not.toBe("none");
    expect(railCollapsed.editorDisplay).not.toBe("none");
    if (testInfo.project.name !== "vp-760") {
      expect(railCollapsed.canvas.width).toBeGreaterThan(base.canvas.width + 80);
    }

    await page.locator("#toggle-workbench-explorer").click();
    await expect(page.locator("#app-shell")).toHaveClass(/workbench-explorer-collapsed/);
    await expect(page.locator(".object-outline")).toBeHidden();
    await expect(page.locator("#toggle-workbench-explorer")).toHaveAttribute("aria-pressed", "true");
    const explorerCollapsed = await getWorkbenchSpaceMetrics(page);
    expect(explorerCollapsed.editorDisplay).not.toBe("none");
    if (testInfo.project.name !== "vp-760") {
      expect(explorerCollapsed.canvas.width).toBeGreaterThan(railCollapsed.canvas.width + 80);
    }

    await page.locator("#toggle-workbench-max-canvas").click();
    await expect(page.locator("#app-shell")).toHaveClass(/workbench-max-canvas/);
    await expect(page.locator(".object-editor-panel")).toBeHidden();
    await expect(page.locator(".workbench-macro-layers")).toBeHidden();
    await expect(page.locator(".workbench-dock")).toBeHidden();
    await expect(page.locator("#toggle-workbench-max-canvas")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#toggle-workbench-inspector-panel")).toHaveAttribute("aria-pressed", "true");
    const maxCanvas = await getWorkbenchSpaceMetrics(page);
    expect(maxCanvas.canvas.height).toBeGreaterThanOrEqual(base.canvas.height);
    expect(maxCanvas.preserved).toEqual(base.preserved);

    await page.evaluate(() => window.navigate("home"));
    await expect(page.locator("#main-content")).toContainText("Project Overview");
    await expect(page.locator("#app-shell")).not.toHaveClass(/workbench-rail-collapsed/);
    await expect(page.locator("#app-shell")).not.toHaveClass(/workbench-explorer-collapsed/);
    await expect(page.locator("#app-shell")).not.toHaveClass(/workbench-inspector-collapsed/);
    await expect(page.locator("#app-shell")).not.toHaveClass(/workbench-max-canvas/);

    await page.evaluate(() => window.navigate("workbench"));
    await expect(page.locator("#app-shell")).toHaveClass(/workbench-max-canvas/);
    await page.locator("#toggle-workbench-max-canvas").click();
    await expect(page.locator("#app-shell")).not.toHaveClass(/workbench-max-canvas/);
    await expect(page.locator(".left-rail")).toBeVisible();
    await expect(page.locator(".object-outline")).toBeVisible();
    await expect(page.locator(".object-editor-panel")).toBeVisible();
    await expect(page.locator(".workbench-macro-layers")).toBeVisible();
    await expect(page.locator(".workbench-dock")).toBeVisible();
    const restored = await getWorkbenchSpaceMetrics(page);
    expect(restored.maxPressed).toBe("false");
    expect(restored.railPressed).toBe("false");
    expect(restored.explorerPressed).toBe("false");
    expect(restored.editorPressed).toBe("false");

    expect(remoteRequests).toEqual([]);
  });
});
