interface LogoDesaProps {
  variant?: 'default' | 'footer';
  className?: string;
}

/**
 * Lambang resmi Kabupaten Tasikmalaya untuk identitas Pemerintah Desa Tanjungsari.
 */
export default function LogoDesa({
  variant = 'default',
  className = '',
}: LogoDesaProps) {
  const ukuranKelas = variant === 'footer' ? 'h-11 w-auto' : 'h-10 w-auto';

  return (
    <img
      src="/images/logo-desa.png"
      alt="Lambang Kabupaten Tasikmalaya"
      width={170}
      height={192}
      decoding="async"
      className={`${ukuranKelas} shrink-0 select-none object-contain ${className}`.trim()}
    />
  );
}
