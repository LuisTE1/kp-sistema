import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WhatsAppButton, whatsappLink } from "./index";
import { assertWhatsAppConfigured } from "./build";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("whatsappLink", () => {
  it("arma el enlace wa.me con el mensaje codificado", () => {
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP", "51987654321");
    expect(whatsappLink("Hola K&P, quiero hacer un pedido de agua.")).toBe(
      "https://wa.me/51987654321?text=Hola%20K%26P%2C%20quiero%20hacer%20un%20pedido%20de%20agua.",
    );
  });

  it("conserva tildes, ñ y saltos de línea", () => {
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP", "51987654321");
    const url = new URL(whatsappLink("Promoción 10+1\nQuiero más"));
    expect(url.searchParams.get("text")).toBe("Promoción 10+1\nQuiero más");
  });

  it("tolera espacios alrededor del número y del mensaje", () => {
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP", " 51987654321 ");
    expect(whatsappLink("  Hola  ")).toBe(
      "https://wa.me/51987654321?text=Hola",
    );
  });

  it("falla con un error claro si falta el número", () => {
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP", "");
    expect(() => whatsappLink("Hola")).toThrow(/Falta NEXT_PUBLIC_WHATSAPP/);
  });

  it.each(["+51987654321", "987 654 321", "abc", "0987654321", "123"])(
    "rechaza el número inválido %j",
    (value) => {
      vi.stubEnv("NEXT_PUBLIC_WHATSAPP", value);
      expect(() => whatsappLink("Hola")).toThrow(/formato inválido/);
    },
  );

  it("rechaza un mensaje vacío", () => {
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP", "51987654321");
    expect(() => whatsappLink("   ")).toThrow(/mensaje/);
  });
});

describe("WhatsAppButton", () => {
  it("renderiza un enlace accesible que abre en pestaña nueva", () => {
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP", "51987654321");
    const html = renderToStaticMarkup(
      <WhatsAppButton message="Quiero la promoción 10+1">
        Pedir por WhatsApp
      </WhatsAppButton>,
    );
    expect(html).toMatch(/^<a /);
    expect(html).toContain(
      'href="https://wa.me/51987654321?text=Quiero%20la%20promoci%C3%B3n%2010%2B1"',
    );
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain("Pedir por WhatsApp");
    expect(html).toContain("se abre en una pestaña nueva");
  });

  it("usa el className recibido en lugar del predeterminado", () => {
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP", "51987654321");
    const html = renderToStaticMarkup(
      <WhatsAppButton message="Hola" className="mi-boton">
        Escribir
      </WhatsAppButton>,
    );
    expect(html).toContain('class="mi-boton"');
  });

  it("falla si falta el número (nunca renderiza un botón roto)", () => {
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP", "");
    expect(() =>
      renderToStaticMarkup(<WhatsAppButton message="Hola">Escribir</WhatsAppButton>),
    ).toThrow(/Falta NEXT_PUBLIC_WHATSAPP/);
  });
});

describe("assertWhatsAppConfigured", () => {
  it("pasa con un número válido y falla si falta", () => {
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP", "51987654321");
    expect(() => assertWhatsAppConfigured()).not.toThrow();
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP", "");
    expect(() => assertWhatsAppConfigured()).toThrow(
      /Falta NEXT_PUBLIC_WHATSAPP/,
    );
  });
});

describe("scripts/assert-env.mjs (guardia del build)", () => {
  const script = fileURLToPath(
    new URL("../../../scripts/assert-env.mjs", import.meta.url),
  );
  // cwd temporal: así el script no lee el .env.local real del proyecto.
  const run = (value: string | undefined) =>
    spawnSync(process.execPath, [script], {
      cwd: tmpdir(),
      encoding: "utf8",
      env: {
        ...process.env,
        NEXT_PUBLIC_WHATSAPP: value,
      } as NodeJS.ProcessEnv,
    });

  it("termina con código 0 con un número válido", () => {
    expect(run("51987654321").status).toBe(0);
  });

  it("termina con código 1 y mensaje claro si falta", () => {
    const result = run(undefined);
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/Falta NEXT_PUBLIC_WHATSAPP/);
  });

  it("termina con código 1 si el formato es inválido", () => {
    const result = run("+51 987");
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/formato inválido/);
  });
});
