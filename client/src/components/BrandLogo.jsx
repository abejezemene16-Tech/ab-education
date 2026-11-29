export default function BrandLogo({
  size = 'md',
  showText = true,
  centered = false,
  inverted = false,
}) {
  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-16 h-16',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg sm:text-xl',
    lg: 'text-2xl',
    xl: 'text-2xl',
  };

  return (
    <div
      className={`inline-flex items-center ${
        centered ? 'flex-col gap-2 text-center' : 'gap-2.5'
      }`}
    >
      <div
        className={`${
          iconSizes[size] || iconSizes.md
        } rounded-full p-0.5 bg-linear-to-tr from-blue-600 via-cyan-400 to-amber-400 shadow-sm shrink-0`}
      >
        <img
          src="/logo.png"
          alt="AB Education Logo"
          className="w-full h-full rounded-full object-cover bg-slate-950"
        />
      </div>

      {showText && (
        <span
          className={`${
            textSizes[size] || textSizes.md
          } font-extrabold tracking-tight whitespace-nowrap ${
            inverted
              ? 'text-white'
              : 'text-slate-900 dark:text-white print:text-slate-900'
          }`}
        >
          <span
            className={
              inverted
                ? 'bg-linear-to-r from-cyan-300 via-sky-200 to-amber-300 bg-clip-text text-transparent'
                : 'bg-linear-to-r from-blue-600 via-indigo-500 to-cyan-500 dark:from-blue-400 dark:via-cyan-400 dark:to-amber-400 bg-clip-text text-transparent print:bg-none print:text-blue-700'
            }
          >
            AB
          </span>{' '}
          Education
        </span>
      )}
    </div>
  );
}