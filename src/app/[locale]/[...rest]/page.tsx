import { notFound } from "next/navigation";

// Captura URLs sem rota para que o 404 seja renderizado dentro do layout de
// [locale], que é quem define <html>, <body> e os estilos globais.
export default function CatchAllPage() {
  notFound();
}
