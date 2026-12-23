import styles from './Button.module.css';

/**
 * @param {{variant?: 'primary'|'secondary'|'ghost'|'danger', size?: 'sm'|'lg'|'icon', block?: boolean}} props
 */
export default function Button({
  variant = 'secondary',
  size,
  block = false,
  className = '',
  type = 'button',
  ...rest
}) {
  const classes = [styles.button, styles[variant], size && styles[size], block && styles.block, className]
    .filter(Boolean)
    .join(' ');

  return <button type={type} className={classes} {...rest} />;
}
