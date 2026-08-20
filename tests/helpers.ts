import type { Page } from "@playwright/test";

/**
 * Charge la page et attend que la scène soit réellement prête — pas seulement
 * que le DOM soit là. Retourne les erreurs console, qu'on assert vides.
 */
export async function boot(page: Page, path = "/") {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto(path);
  await page.waitForFunction(() => Boolean(window.__fmmci?.stage), null, { timeout: 60_000 });
  // Le mot-marque n'est échantillonné qu'une fois la police chargée : avant ça,
  // le nuage serait dessiné dans une police de repli.
  await page
    .waitForFunction(() => window.__fmmci!.stage!.wordSampled(), null, { timeout: 30_000 })
    .catch(() => {
      /* la scène reste testable sans le mot-marque : l'assertion le dira */
    });
  await settle(page);
  return errors;
}

/** Laisse passer quelques frames pour que la boucle ait rendu l'état demandé. */
export async function settle(page: Page, frames = 10) {
  await page.evaluate(
    (count) =>
      new Promise<void>((resolve) => {
        let seen = 0;
        const step = () => (++seen >= count ? resolve() : requestAnimationFrame(step));
        requestAnimationFrame(step);
      }),
    frames,
  );
}

/** Défilement immédiat vers une position absolue, en pixels. */
export async function scrollTo(page: Page, y: number) {
  await page.evaluate((value) => {
    const lenis = window.__fmmci?.lenis;
    if (lenis) lenis.scrollTo(value, { immediate: true });
    else window.scrollTo(0, value);
  }, y);
  await settle(page);
}

/** Place le scroll sur une progression du hero (0 → 1). */
export async function scrollHeroTo(page: Page, progress: number) {
  const y = await page.evaluate((value) => {
    const hero = document.querySelector<HTMLElement>('[data-testid="hero"]')!;
    return hero.offsetTop + (hero.offsetHeight - window.innerHeight) * value;
  }, progress);
  await scrollTo(page, y);
}

/**
 * Amène une section à une fraction de sa propre traversée. 0 = son haut arrive
 * en bas de l'écran, 1 = son bas a quitté le haut de l'écran.
 */
export async function scrollSectionTo(page: Page, testId: string, progress: number) {
  const y = await page.evaluate(
    ({ id, value }) => {
      const node = document.querySelector<HTMLElement>(`[data-testid="${id}"]`)!;
      const start = node.offsetTop - window.innerHeight;
      const distance = node.offsetHeight + window.innerHeight;
      return start + distance * value;
    },
    { id: testId, value: progress },
  );
  await scrollTo(page, Math.max(0, y));
}

/** L'état de scroll tel que la boucle de rendu le lit. */
export async function sceneState(page: Page) {
  return page.evaluate(() => {
    const state = window.__fmmci!.state!;
    return {
      hero: state.hero,
      network: state.network,
      divisions: state.divisions,
      layers: state.layers,
      sentinel: state.sentinel,
      sectors: state.sectors,
      reach: state.reach,
      activeDivision: state.activeDivision,
      visible: state.visible,
    };
  });
}

/**
 * Compte les pixels non transparents du canvas de la scène, et leur centre de
 * gravité. C'est la seule façon d'assurer que la scène **dessine** quelque
 * chose : un canvas vide passerait tous les tests de DOM.
 */
export async function canvasInk(page: Page) {
  return page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>("#territory-stage canvas")!;
    const context = canvas.getContext("2d")!;
    const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
    let count = 0;
    let sumX = 0;
    let sumY = 0;
    let minX = width;
    let maxX = 0;
    let minY = height;
    let maxY = 0;
    for (let y = 0; y < height; y += 2) {
      for (let x = 0; x < width; x += 2) {
        if (data[(y * width + x) * 4 + 3] < 24) continue;
        count += 1;
        sumX += x;
        sumY += y;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
    return {
      count,
      width,
      height,
      centerX: count ? sumX / count / width : 0,
      centerY: count ? sumY / count / height : 0,
      // En pixels, pas en fraction : normaliser x par la largeur et y par la
      // hauteur comparerait deux échelles différentes et donnerait un rapport
      // de formes faux sur un écran qui n'est pas carré.
      spanX: count ? maxX - minX : 0,
      spanY: count ? maxY - minY : 0,
    };
  });
}

/**
 * Contraste réel entre un texte et la surface qui le porte.
 *
 * Les couleurs du site passent par `color-mix()`, que le navigateur sérialise
 * en `oklab(… / α)` : impossible d'en lire les composantes à la main. On les
 * fait résoudre par un canvas, puis on compose les alphas jusqu'au fond de
 * page — c'est le seul calcul qui corresponde à ce que l'œil voit.
 */
export async function contrastOf(page: Page, selector: string) {
  return page.evaluate((target) => {
    const probe = document.createElement("canvas");
    probe.width = 1;
    probe.height = 1;
    const context = probe.getContext("2d", { willReadFrequently: true })!;

    const resolve = (css: string): [number, number, number, number] => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = "#000";
      context.fillStyle = css;
      context.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
      return [r, g, b, a / 255];
    };

    const over = (
      top: [number, number, number, number],
      bottom: [number, number, number, number],
    ): [number, number, number, number] => [
      top[0] * top[3] + bottom[0] * (1 - top[3]),
      top[1] * top[3] + bottom[1] * (1 - top[3]),
      top[2] * top[3] + bottom[2] * (1 - top[3]),
      1,
    ];

    const node = document.querySelector<HTMLElement>(target);
    if (!node) throw new Error(`introuvable : ${target}`);

    // Empile toutes les surfaces peintes, du fond de page jusqu'au texte.
    const stack: [number, number, number, number][] = [];
    let surface: HTMLElement | null = node;
    while (surface) {
      const value = getComputedStyle(surface).backgroundColor;
      const resolved = resolve(value);
      if (resolved[3] > 0.001) stack.push(resolved);
      surface = surface.parentElement;
    }
    let background: [number, number, number, number] = [255, 255, 255, 1];
    for (let i = stack.length - 1; i >= 0; i -= 1) background = over(stack[i], background);
    const text = over(resolve(getComputedStyle(node).color), background);

    const channel = (value: number) => {
      const c = value / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    const luminance = (color: number[]) =>
      0.2126 * channel(color[0]) + 0.7152 * channel(color[1]) + 0.0722 * channel(color[2]);

    const a = luminance(text);
    const b = luminance(background);
    return {
      ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
      text,
      background,
    };
  }, selector);
}

export async function setTheme(page: Page, theme: "dark" | "light") {
  await page.evaluate((value) => {
    document.documentElement.dataset.theme = value;
    localStorage.setItem("fmmci-theme", value);
  }, theme);
  // Les surfaces ont une transition de 0,4 s : mesurer trop tôt, c'est mesurer
  // une couleur intermédiaire qui n'existe sur aucun écran au repos.
  await page.waitForTimeout(600);
  await settle(page, 6);
}

/** Amène la n-ième ligne de division au tiers haut de l'écran. */
export async function scrollToDivision(page: Page, index: number) {
  const y = await page.evaluate((position) => {
    const rows = document.querySelectorAll<HTMLElement>("[data-division-row]");
    const row = rows[position];
    const top = row.getBoundingClientRect().top + window.scrollY;
    return top + row.offsetHeight / 2 - window.innerHeight * 0.4;
  }, index);
  await scrollTo(page, Math.max(0, y));
}
