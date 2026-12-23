import { VERDICT_LABEL } from '../data/labels';
import type { Review } from '../types/place';

export function PlaceReview({ review }: { review: Review | null }) {
  if (!review) {
    return (
      <section className="place-review">
        <h3 className="place-review__title">후기</h3>
        <p className="place-review__empty">아직 후기를 쓰지 않은 곳입니다.</p>
      </section>
    );
  }

  const rows = [
    ['좋았던 점', review.good],
    ['아쉬운 점', review.bad],
    ['팁', review.tip],
  ].filter((row): row is [string, string] => Boolean(row[1]));

  return (
    <section className="place-review">
      <h3 className="place-review__title">후기</h3>
      <p className="place-review__verdict">{VERDICT_LABEL[review.verdict]}</p>
      <p className="place-review__summary">{review.summary}</p>
      <dl className="place-review__list">
        {rows.map(([term, text]) => (
          <div key={term} className="place-review__row">
            <dt className="place-review__term">{term}</dt>
            <dd className="place-review__text">{text}</dd>
          </div>
        ))}
      </dl>
      <p className="place-review__date">
        <time dateTime={review.visitedAt}>{review.visitedAt.replace('-', '년 ')}월</time> 방문
      </p>
    </section>
  );
}
