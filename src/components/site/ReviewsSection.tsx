import { Star } from "lucide-react";

const REVIEWS = [
  {
    nick: "ArseniyInvesto",
    text: "заказывал плагин на заряд ветра для ранних версий, все четинька , ставлю пять звезд (хотелось бы 100/5)",
  },
  {
    nick: "jofi8k",
    text: "Все прекрасно сделал, было много правок, сделал оперативно! Советую!",
  },
  {
    nick: "Bondar3501",
    text: "Нужен был анализ сервера, нашёл все минусы и подробно описал проблемы, в кратчайшие сроки всё исправил и скинул готовый результат",
  },
  {
    nick: "Rewards",
    text: "Топчик берите не пожелеете",
  },
  {
    nick: "Hinti22",
    text: "советую покупать плагины,лучший в своем деле",
  },
  {
    nick: "momoakk1",
    text: "Все прекрасно, отлично все объясняет",
  },
  {
    nick: "Bondar3501",
    text: "Вай ваще топ чел делает грязюку конкретную, я его руки целовал",
  },
  {
    nick: "Rewards",
    text: "Отличный продавец! Плагин именно такой, как в описании, работает без косяков. Связь быстрая, все вопросы решались мгновенно. Документация прилагалась. Рекомендую, буду брать еще.",
  },
  {
    nick: "zoomer0k",
    text: "Все сделал четко и быстро, как всегда. Даже настроил текстурпак и не взял за это деньги, всем советую!!!",
  },
] as const;

function FiveStars() {
  return (
    <span className="ref-review-stars" role="img" aria-label="Оценка 5 из 5">
      {Array.from({ length: 5 }, (_, index) => (
        <Star key={index} aria-hidden="true" fill="currentColor" />
      ))}
    </span>
  );
}

export function ReviewsSection() {
  return (
    <section className="ref-reviews" id="reviews" aria-labelledby="reviews-title">
      <div className="ref-reviews-showcase">
        <header className="ref-reviews-intro">
          <h2 id="reviews-title">Отзывы нашей студии</h2>
          <p>Что говорят клиенты после работы с NCEA</p>
        </header>
        <img
          className="ref-reviews-art"
          src="/images/reviews/minecraft-client-reviews.webp"
          alt="Minecraft-персонаж NCEA рядом с ящиками и инструментами"
          width={1126}
          height={580}
          loading="lazy"
        />
      </div>

      <div className="ref-review-grid">
        {REVIEWS.map((review, index) => (
          <article className="ref-review-card" key={`${review.nick}-${index}`}>
            <header>
              <h3>{review.nick}</h3>
              <FiveStars />
            </header>
            <blockquote>
              <p>{review.text}</p>
            </blockquote>
          </article>
        ))}
      </div>
    </section>
  );
}
