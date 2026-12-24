import styles from './ActionButton.module.css';

/** @param {{look?: 'fill'|'second'|'soft'|'outline'|'plain', href?: string}} props href가 있으면 새 창으로 여는 링크가 된다. */
export default function ActionButton({ look = 'outline', href, className = '', ...rest }) {
  const classes = `${styles.action} ${styles[look]} ${className}`;
  if (href) return <a className={classes} href={href} target="_blank" rel="noreferrer" {...rest} />;
  return <button type="button" className={classes} {...rest} />;
}
