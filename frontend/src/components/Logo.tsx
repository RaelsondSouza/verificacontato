/**
 * Logo oficial do VerificaContato (arquivos em frontend/public).
 * Há duas versões: texto azul-marinho para o tema claro e texto branco para o tema escuro;
 * o CSS (index.css) mostra a versão certa conforme o tema escolhido.
 */
export function Logo({ className = 'h-9 sm:h-10' }: { className?: string }) {
  return (
    <span className="inline-flex items-center">
      <img src="/logo-escuro.svg" alt="VerificaContato" width={579} height={126} className={`logo-escuro w-auto ${className}`} />
      <img src="/logo.svg" alt="VerificaContato" width={579} height={126} className={`logo-claro w-auto ${className}`} />
    </span>
  );
}
