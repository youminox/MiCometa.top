import Link from "next/link";

export default function NotFound() {
  return (
    <section className="pt-36 pb-28">
      <div className="wrap max-w-2xl text-center space-y-5">
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
          Error 404
        </p>
        <h1 className="text-5xl sm:text-7xl font-black tracking-[-0.05em]">
          Esta línea se soltó.
        </h1>
        <p className="text-lg text-[#100d0c]/75">
          La página que buscas no existe o todavía no forma parte del catálogo activo.
        </p>
        <div className="flex flex-wrap justify-center gap-4 pt-3">
          <Link href="/" className="btn">
            Volver al inicio
          </Link>
          <Link href="/recomendador/" className="more self-center">
            Abrir recomendador
          </Link>
        </div>
      </div>
    </section>
  );
}
