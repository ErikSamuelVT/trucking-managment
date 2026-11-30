"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { z } from "zod";

import { Button, Card, Input, Textarea, useToast } from "@/components/ui";

import { generarNominaAction } from "../actions/nomina.actions";
import { useBitacoraRealtime } from "../hooks/use-bitacora-realtime";
import { TEXTO_SIN_RANGO } from "../lib/plantilla";
import { nominaSchema } from "../schemas/nomina.schema";
import type { NominaFieldErrors, RangoNomina } from "../types";

async function copiarTexto(texto: string): Promise<void> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(texto);
      return;
    } catch {
      // Continuar con el respaldo para navegadores o contextos sin permiso.
    }
  }

  if (typeof document === "undefined") {
    throw new Error("El portapapeles no está disponible.");
  }

  const area = document.createElement("textarea");
  area.value = texto;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.top = "0";
  area.style.left = "-9999px";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.focus();
  area.select();
  area.setSelectionRange(0, area.value.length);

  try {
    const copiado = document.execCommand("copy");

    if (!copiado) {
      throw new Error("No fue posible copiar el texto.");
    }
  } finally {
    document.body.removeChild(area);
  }
}

export function NominasClient() {
  const { toast } = useToast();
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFinal, setFechaFinal] = useState("");
  const [texto, setTexto] = useState(TEXTO_SIN_RANGO);
  const [rangoActivo, setRangoActivo] = useState<RangoNomina | null>(null);
  const [fieldErrors, setFieldErrors] = useState<NominaFieldErrors>({});
  const [copiado, setCopiado] = useState(false);
  const [isPending, startTransition] = useTransition();
  const copiadoTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const solicitudRef = useRef(0);

  useEffect(() => {
    return () => {
      if (copiadoTimer.current) {
        clearTimeout(copiadoTimer.current);
      }
    };
  }, []);

  const regenerar = useCallback(async () => {
    if (!rangoActivo) {
      return;
    }

    const solicitud = ++solicitudRef.current;
    const result = await generarNominaAction(rangoActivo);

    if (solicitud !== solicitudRef.current) {
      return;
    }

    if (result.status === "success" && result.texto !== undefined) {
      setTexto(result.texto);
      return;
    }

    toast({
      variant: "error",
      title: "No se pudo actualizar la nómina",
      description: result.message,
    });
  }, [rangoActivo, toast]);

  useBitacoraRealtime({
    enabled: rangoActivo !== null,
    onChange: regenerar,
  });

  function generar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = nominaSchema.safeParse({
      fecha_inicio: fechaInicio,
      fecha_final: fechaFinal,
    });

    if (!parsed.success) {
      solicitudRef.current += 1;
      const errores = z.flattenError(parsed.error);

      setFieldErrors(errores.fieldErrors);
      setTexto(TEXTO_SIN_RANGO);
      setRangoActivo(null);
      setCopiado(false);
      toast({
        variant: "error",
        title: "Revisa el rango de fechas",
        description:
          errores.formErrors[0] ??
          "Las fechas de inicio y final son obligatorias.",
      });
      return;
    }

    setFieldErrors({});
    const rango = parsed.data;

    startTransition(async () => {
      const result = await generarNominaAction(rango);

      if (result.status === "error") {
        solicitudRef.current += 1;
        setFieldErrors(result.fieldErrors ?? {});
        setTexto(TEXTO_SIN_RANGO);
        setRangoActivo(null);
        setCopiado(false);
        toast({
          variant: "error",
          title: "No se pudo generar la nómina",
          description: result.message,
        });
        return;
      }

      if (result.texto !== undefined) {
        solicitudRef.current += 1;
        setTexto(result.texto);
        setRangoActivo(rango);
        setCopiado(false);
        toast({
          variant: "success",
          title: "Nómina generada",
          description: result.message,
        });
      }
    });
  }

  function limpiar() {
    solicitudRef.current += 1;

    if (copiadoTimer.current) {
      clearTimeout(copiadoTimer.current);
      copiadoTimer.current = undefined;
    }

    setFechaInicio("");
    setFechaFinal("");
    setTexto(TEXTO_SIN_RANGO);
    setRangoActivo(null);
    setFieldErrors({});
    setCopiado(false);
  }

  async function copiar() {
    if (!rangoActivo) {
      return;
    }

    try {
      await copiarTexto(texto);
      setCopiado(true);

      if (copiadoTimer.current) {
        clearTimeout(copiadoTimer.current);
      }

      copiadoTimer.current = setTimeout(() => setCopiado(false), 2000);

      toast({
        variant: "success",
        title: "Texto copiado",
        description: "La nómina está en el portapapeles.",
      });
    } catch (error) {
      console.error("Error al copiar la nómina:", error);

      toast({
        variant: "error",
        title: "No se pudo copiar",
        description: "Selecciona el texto y cópialo manualmente.",
      });
    }
  }

  return (
    <Card>
      <div className="flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h3 className="hidden text-2xl leading-none font-bold tracking-tight md:block">
            Nóminas
          </h3>

          <form
            onSubmit={generar}
            noValidate
            className="flex w-full flex-col gap-3 md:w-auto md:flex-row md:flex-wrap md:items-end md:justify-end"
          >
            <Input
              label="Fecha de inicio"
              type="date"
              aria-required="true"
              autoComplete="off"
              value={fechaInicio}
              onChange={(event) => setFechaInicio(event.target.value)}
              error={fieldErrors.fecha_inicio?.[0]}
              labelClassName="font-semibold"
              containerClassName="w-full md:w-44"
            />
            <Input
              label="Fecha final"
              type="date"
              aria-required="true"
              autoComplete="off"
              value={fechaFinal}
              onChange={(event) => setFechaFinal(event.target.value)}
              error={fieldErrors.fecha_final?.[0]}
              labelClassName="font-semibold"
              containerClassName="w-full md:w-44"
            />
            <Button
              type="submit"
              isLoading={isPending}
              loadingText="Generando…"
              className="w-full md:w-auto"
            >
              Generar nómina
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={limpiar}
              disabled={!rangoActivo || isPending}
              className="w-full md:w-auto"
            >
              Limpiar nómina
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={copiar}
              disabled={!rangoActivo || isPending}
              className="w-full md:w-auto"
            >
              {copiado ? "Copiado" : "Copiar"}
            </Button>
          </form>
        </div>

        <Textarea
          label="Vista previa de la nómina"
          value={texto}
          readOnly
          rows={10}
          spellCheck={false}
          aria-live="polite"
          style={{ resize: "none" }}
          className="h-[45vh] max-h-[450px] min-h-[255px] overflow-y-auto font-mono text-[13px] leading-6"
          hint="Puedes copiar el texto y pegarlo directamente en WhatsApp."
        />
      </div>
    </Card>
  );
}
