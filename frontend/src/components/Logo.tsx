/**
 * Logo oficial do VerificaContato (arquivos em frontend/public).
 * Há duas versões: texto azul-marinho para o tema claro e texto branco para o tema escuro;
 * o CSS (index.css) mostra a versão certa conforme o tema escolhido.
 */
export function Logo({ className = 'h-12 sm:h-14' }: { className?: string }) {
  return (
    <span className="inline-flex items-center">
      <img src="/logo-escuro.svg" alt="VerificaContato" width={623} height={157} className={`logo-escuro w-auto ${className}`} />
      <img src="/logo.svg" alt="VerificaContato" width={623} height={157} className={`logo-claro w-auto ${className}`} />
    </span>
  );
}
