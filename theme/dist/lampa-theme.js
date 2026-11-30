/* Lampa theme plugin v1.0.0 */
/*
 * Lampa — тема оформления (премиальный Smart TV дизайн).
 *
 * Плагин только меняет внешний вид и добавляет элементы поверх существующей
 * архитектуры Lampa 3.x. Он ничего не заменяет:
 *   - навигация вызывает обработчики оригинального бокового меню;
 *   - баннер подключается к компонентам main/category через их события (Emit.use);
 *   - карточки дополняются через модуль Ratting класса Card (Lampa.Maker.map);
 *   - страница фильма — оригинальный компонент full, плагин добавляет одну кнопку;
 *   - плеер не трогается (только CSS-оформление панели).
 *
 * Код написан на ES5 (старые браузеры телевизоров), сборка — theme/build.mjs.
 */
(function () {
    'use strict';

    var VERSION = '1.0.0';
    var CSS = "body.lp-theme{background-color: #101116;color: #F2F2F5}body.lp-theme .background{background-color: #101116}body.lp-theme .background canvas,body.lp-theme .background img{opacity: 0.55}body.lp-theme .head__body{background: linear-gradient(180deg,rgba(16,17,22,0.92) 0%,rgba(16,17,22,0.78) 100%);border-bottom: 1px solid rgba(255,255,255,0.06);box-shadow: 0 0.6em 2em rgba(0,0,0,0.25);padding-top: 0.55em;padding-bottom: 0.55em}@supports ((-webkit-backdrop-filter: blur(1px)) or (backdrop-filter: blur(1px))){body.lp-theme.lp-glass .head__body{background: linear-gradient(180deg,rgba(25,27,36,0.62) 0%,rgba(16,17,22,0.48) 100%);-webkit-backdrop-filter: blur(22px) saturate(140%);backdrop-filter: blur(22px) saturate(140%)}}body.lp-theme .head__title{font-size: 1.25em;font-weight: 400;color: #A7A9B2;letter-spacing: 0.01em;margin-left: 0.6em}body.lp-theme.lp-nav-on.lp-on-section .head__title{visibility: hidden}body.lp-theme .head__action{color: #F2F2F5;background-color: rgba(255,255,255,0.05);-webkit-transition: background-color 0.2s,color 0.2s,-webkit-transform 0.2s;transition: background-color 0.2s,color 0.2s,transform 0.2s}body.lp-theme .head__action.focus,body.lp-theme .head__action.hover{background-color: #F2F2F5;color: #101116;-webkit-transform: scale(1.06);transform: scale(1.06)}body.lp-theme .head__time-now{font-weight: 300;color: #F2F2F5}body.lp-theme .head__time-date,body.lp-theme .head__time-week{color: #A7A9B2}.lp-nav{display: none}body.lp-theme.lp-nav-on .lp-nav{display: -webkit-box;display: -webkit-flex;display: flex;-webkit-box-align: center;-webkit-align-items: center;align-items: center;-webkit-flex-shrink: 0;flex-shrink: 0;margin-left: 0.4em;padding: 0.25em;border-radius: 3em;background-color: rgba(255,255,255,0.04);border: 1px solid rgba(255,255,255,0.06)}.lp-nav__item{position: relative;padding: 0.5em 1.2em;margin-right: 0.15em;border-radius: 3em;font-size: 1.15em;font-weight: 500;line-height: 1.2;color: #A7A9B2;white-space: nowrap;cursor: pointer;-webkit-transition: background-color 0.22s,color 0.22s,box-shadow 0.22s;transition: background-color 0.22s,color 0.22s,box-shadow 0.22s}.lp-nav__item:last-child{margin-right: 0}.lp-nav__item--active{color: #F2F2F5;background-color: rgba(255,255,255,0.1);box-shadow: inset 0 0 0 1px rgba(255,255,255,0.12)}.lp-nav__item::after{content: '';position: absolute;left: 50%;bottom: 0.18em;width: 1.2em;height: 0.14em;margin-left: -0.6em;border-radius: 1em;background: linear-gradient(90deg,#C9CCD4,#FFFFFF);opacity: 0;-webkit-transform: scaleX(0.3);transform: scaleX(0.3);-webkit-transition: opacity 0.25s,-webkit-transform 0.25s;transition: opacity 0.25s,transform 0.25s}.lp-nav__item--active::after{opacity: 1;-webkit-transform: scaleX(1);transform: scaleX(1)}.lp-nav__item.focus,.lp-nav__item.hover{color: #101116;background-color: #F2F2F5;box-shadow: 0 0.3em 1.2em rgba(255,255,255,0.12)}.lp-nav__item.focus::after,.lp-nav__item.hover::after{background: #101116}@media screen and (max-width: 767px){body.lp-theme.lp-nav-on .lp-nav{margin-left: 0;overflow: hidden}.lp-nav__item{padding: 0.45em 0.8em;font-size: 1em}body.lp-theme.lp-nav-on .head__title,body.lp-theme.lp-nav-on .head__time{display: none}}@media screen and (max-width: 480px){.lp-nav__item{padding: 0.4em 0.6em;font-size: 0.9em}}body.lp-theme .wrap__left{background: linear-gradient(90deg,rgba(16,17,22,0.97) 0%,rgba(16,17,22,0.9) 100%);border-right: 1px solid rgba(255,255,255,0.05)}body.lp-theme .menu__item{border-radius: 1em;color: #A7A9B2;-webkit-transition: background-color 0.2s,color 0.2s;transition: background-color 0.2s,color 0.2s}body.lp-theme .menu__item.focus,body.lp-theme .menu__item.hover{background-color: #F2F2F5;color: #101116}body.lp-theme .menu__split{border-color: rgba(255,255,255,0.06);background-color: rgba(255,255,255,0.06)}.lp-hero{display: none}body.lp-theme .lp-screen{position: relative}body.lp-theme .lp-heroed>.lp-hero{display: block;position: absolute;left: 0;right: 0;top: -4em;height: 74vh;z-index: 0;overflow: hidden;pointer-events: none;-webkit-transition: opacity 0.5s ease,-webkit-transform 0.5s ease;transition: opacity 0.5s ease,transform 0.5s ease}body.lp-theme .lp-heroed>.scroll{position: relative;z-index: 1}.lp-hero__layer{position: absolute;left: 0;top: 0;right: 0;bottom: 0;background-color: #101116;background-size: cover;background-position: 50% 20%;background-repeat: no-repeat;opacity: 0;-webkit-transform: scale(1.04);transform: scale(1.04);-webkit-transition: opacity 1.1s ease,-webkit-transform 8s linear;transition: opacity 1.1s ease,transform 8s linear;will-change: opacity}.lp-hero__layer--on{opacity: 1;-webkit-transform: scale(1);transform: scale(1)}.lp-hero__shade{position: absolute;left: 0;top: 0;right: 0;bottom: 0;background: linear-gradient(0deg,#101116 0%,rgba(16,17,22,0.86) 18%,rgba(16,17,22,0.15) 55%,rgba(16,17,22,0.35) 100%),linear-gradient(90deg,rgba(16,17,22,0.92) 0%,rgba(16,17,22,0.55) 38%,rgba(16,17,22,0) 70%)}.lp-hero__info{position: absolute;left: 2.5em;bottom: 36%;width: 46%;max-width: 44em;-webkit-transition: opacity 0.26s ease,-webkit-transform 0.26s ease;transition: opacity 0.26s ease,transform 0.26s ease}.lp-hero__info--out{opacity: 0;-webkit-transform: translateY(0.6em);transform: translateY(0.6em)}.lp-hero__meta{display: -webkit-box;display: -webkit-flex;display: flex;-webkit-box-align: center;-webkit-align-items: center;align-items: center;-webkit-flex-wrap: wrap;flex-wrap: wrap;font-size: 1.05em;color: #A7A9B2;letter-spacing: 0.02em}.lp-hero__meta i{display: inline-block;width: 0.3em;height: 0.3em;margin: 0 0.7em;border-radius: 50%;background-color: rgba(167,169,178,0.6)}.lp-hero__type{text-transform: uppercase;letter-spacing: 0.18em;font-size: 0.85em;font-weight: 600;color: #D9DBE1}.lp-hero__rate b{font-weight: 700;color: #F2F2F5;margin-right: 0.2em}.lp-hero__title{margin-top: 0.35em;font-size: 3.6em;font-weight: 700;line-height: 1.05;letter-spacing: -0.01em;color: #F2F2F5;text-shadow: 0 0.08em 0.6em rgba(0,0,0,0.35);display: -webkit-box;-webkit-line-clamp: 2;-webkit-box-orient: vertical;overflow: hidden}.lp-hero__title--long{font-size: 2.6em;line-height: 1.1}.lp-hero__descr{margin-top: 0.8em;font-size: 1.15em;line-height: 1.5;color: #C4C6CE;display: -webkit-box;-webkit-line-clamp: 3;-webkit-box-orient: vertical;overflow: hidden}.lp-hero__dots{display: -webkit-box;display: -webkit-flex;display: flex;margin-top: 1.3em}.lp-hero__dots span{width: 0.45em;height: 0.45em;margin-right: 0.5em;border-radius: 1em;background-color: rgba(255,255,255,0.25);-webkit-transition: width 0.4s ease,background-color 0.4s ease;transition: width 0.4s ease,background-color 0.4s ease}.lp-hero__dots span.active{width: 1.8em;background-color: #F2F2F5}body.lp-theme .lp-heroed>.lp-screen__scroll>.scroll__content{-webkit-transform: translate3d(0,44vh,0);transform: translate3d(0,44vh,0);-webkit-transition: -webkit-transform 0.45s cubic-bezier(0.22,0.61,0.36,1);transition: transform 0.45s cubic-bezier(0.22,0.61,0.36,1)}body.lp-theme .lp-heroed--collapsed>.lp-screen__scroll>.scroll__content{-webkit-transform: translate3d(0,0,0);transform: translate3d(0,0,0)}body.lp-theme .lp-heroed>.lp-hero--collapsed{opacity: 0.28;-webkit-transform: translate3d(0,-6vh,0);transform: translate3d(0,-6vh,0)}body.lp-theme .lp-heroed>.lp-hero--collapsed .lp-hero__info{opacity: 0}body.lp-theme .lp-heroed:not(.lp-heroed--collapsed)>.lp-screen__scroll.scroll--mask{-webkit-mask-image: linear-gradient(to bottom,#fff 0%,#fff 92%,rgba(255,255,255,0) 100%);mask-image: linear-gradient(to bottom,#fff 0%,#fff 92%,rgba(255,255,255,0) 100%)}@media screen and (max-width: 767px){body.lp-theme .lp-heroed>.lp-hero{height: 62vh}.lp-hero__info{left: 1.5em;right: 1.5em;width: auto;bottom: 38%}.lp-hero__title{font-size: 2.4em}.lp-hero__title--long{font-size: 1.9em}.lp-hero__descr{-webkit-line-clamp: 2}body.lp-theme .lp-heroed>.lp-screen__scroll>.scroll__content{-webkit-transform: translate3d(0,34vh,0);transform: translate3d(0,34vh,0)}}body.lp-theme .items-line{padding-bottom: 2.4em}body.lp-theme .items-line__head{margin-bottom: 1em}body.lp-theme .items-line__title{font-size: 1.55em;font-weight: 600;letter-spacing: 0.005em;color: #F2F2F5}body.lp-theme .items-line__more{background-color: rgba(255,255,255,0.06);border: 1px solid rgba(255,255,255,0.08);color: #A7A9B2;-webkit-transition: background-color 0.2s,color 0.2s;transition: background-color 0.2s,color 0.2s}body.lp-theme .items-line__more.focus,body.lp-theme .items-line__more.hover{background-color: #F2F2F5;color: #101116}body.lp-theme .items-line .card:not(.card--wide):not(.card--collection):not(.card--category){width: 15em;margin-right: 1.1em}body.lp-theme.lp-cards--compact .items-line .card:not(.card--wide):not(.card--collection):not(.card--category){width: 13em}body.lp-theme.lp-cards--large .items-line .card:not(.card--wide):not(.card--collection):not(.card--category){width: 16.5em}body.lp-theme .items-line.lp-line--new .card:not(.card--wide):not(.card--collection):not(.card--category){width: 17.5em;margin-right: 1.3em}body.lp-theme.lp-cards--large .items-line.lp-line--new .card:not(.card--wide):not(.card--collection):not(.card--category){width: 18.3em}body.lp-theme .card__view{border-radius: 1.1em;-webkit-transition: -webkit-transform 0.22s cubic-bezier(0.22,0.61,0.36,1);transition: transform 0.22s cubic-bezier(0.22,0.61,0.36,1);-webkit-transform: translateZ(0);transform: translateZ(0)}body.lp-theme .card__img{border-radius: 1.1em;background-color: #22242D}body.lp-theme .card--lp .card__view::before{content: '';position: absolute;left: 0;top: 0;right: 0;bottom: 0;border-radius: 1.1em;box-shadow: inset 0 0 0 1px rgba(255,255,255,0.06);z-index: 1;pointer-events: none}body.lp-theme .card.focus .card__view,body.lp-theme .card.hover .card__view{-webkit-transform: scale(1.06);transform: scale(1.06)}body.lp-theme .card.focus .card__view::after,body.lp-theme .card.hover .card__view::after{top: -0.3em;left: -0.3em;right: -0.3em;bottom: -0.3em;border: 0.18em solid rgba(242,242,245,0.92);border-radius: 1.35em;box-shadow: 0 0 1.4em rgba(255,255,255,0.12)}body.lp-theme .card.hover:not(.focus) .card__view::after{border-color: rgba(242,242,245,0.45);box-shadow: none}body.lp-theme .card__title{margin-top: 0.15em;font-size: 1.15em;font-weight: 500;line-height: 1.25;color: #F2F2F5;-webkit-line-clamp: 2;max-height: 2.5em}body.lp-theme .card__age{margin-top: 0.35em;font-size: 0.95em;color: #A7A9B2}body.lp-theme .card.focus .card__title{color: #FFFFFF}.card__lp-rate{display: none}body.lp-theme .card--lp .card__vote{display: none}body.lp-theme .card__lp-rate{display: -webkit-box;display: -webkit-flex;display: flex;-webkit-box-align: center;-webkit-align-items: center;align-items: center;position: absolute;left: 0.6em;bottom: 0.6em;z-index: 2;padding: 0.28em 0.55em;border-radius: 0.6em;background-color: rgba(16,17,22,0.78);border: 1px solid rgba(255,255,255,0.1);font-size: 0.85em;line-height: 1.1;color: #F2F2F5}body.lp-theme .card__lp-rate b{margin-right: 0.35em;font-size: 0.78em;font-weight: 700;letter-spacing: 0.04em;color: #A7A9B2}body.lp-theme .card__lp-rate--imdb b{color: #E8E9ED}body.lp-theme .card__lp-rate span{font-weight: 600}body.lp-theme .card--lp .card__marker{bottom: 2.6em}.card__lp-4k{display: none}.lp-badge-4k{display: inline-block;padding: 0.2em 0.45em;border-radius: 0.4em;background: linear-gradient(135deg,#FFFFFF 0%,#C9CCD4 100%);color: #101116;font-size: 0.75em;font-weight: 800;letter-spacing: 0.06em;line-height: 1.1}body.lp-theme .card__lp-4k{display: block;position: absolute;right: 0.6em;top: 0.6em;z-index: 2}body.lp-theme .card__quality{border-radius: 0.5em;background-color: rgba(16,17,22,0.78);color: #F2F2F5}body.lp-theme .card__icons-inner{background-color: rgba(16,17,22,0.7)}body.lp-theme .card--wide .card__view{border-radius: 1.1em}body.lp-theme .card__promo{background: linear-gradient(0deg,rgba(16,17,22,0.92) 0%,rgba(16,17,22,0) 100%)}body.lp-theme .full-start__background{opacity: 0;-webkit-transition: opacity 0.8s ease;transition: opacity 0.8s ease}body.lp-theme .full-start__background.loaded{opacity: 0.62}body.lp-theme .lp-full::before{content: '';position: absolute;left: 0;top: -4em;right: 0;height: 100vh;z-index: 0;pointer-events: none;background: linear-gradient(90deg,rgba(16,17,22,0.95) 0%,rgba(16,17,22,0.75) 40%,rgba(16,17,22,0.2) 100%),linear-gradient(0deg,#101116 0%,rgba(16,17,22,0) 45%)}body.lp-theme .lp-full>*{position: relative;z-index: 1}body.lp-theme .lp-full>.full-start__background{position: absolute;z-index: 0}body.lp-theme .full-start-new__poster{border-radius: 1.3em;overflow: hidden;box-shadow: 0 1.5em 3.5em rgba(0,0,0,0.55),0 0 0 1px rgba(255,255,255,0.07)}body.lp-theme .full-start-new__img{border-radius: 1.3em}body.lp-theme .full-start-new__head{color: #A7A9B2;letter-spacing: 0.04em}body.lp-theme .full-start-new__title{font-weight: 700;letter-spacing: -0.01em;line-height: 1.05;color: #F2F2F5}body.lp-theme .full-start-new__tagline{color: #C4C6CE;font-style: italic;font-weight: 300}body.lp-theme .full-start-new__details{color: #A7A9B2;display: -webkit-box;-webkit-line-clamp: 2;-webkit-box-orient: vertical;overflow: hidden}body.lp-theme .full-start__rate{border-radius: 0.6em;background-color: rgba(255,255,255,0.07);border: 1px solid rgba(255,255,255,0.08)}body.lp-theme .full-start__rate>div:first-child{background-color: transparent;font-weight: 700;color: #F2F2F5}body.lp-theme .full-start__pg,body.lp-theme .full-start__status{border-color: rgba(255,255,255,0.25);color: #D9DBE1}body.lp-theme .full-start-new__reactions{opacity: 0.8}body.lp-theme .full-start__button{border-radius: 3em;background-color: rgba(255,255,255,0.08);border: 1px solid rgba(255,255,255,0.08);color: #F2F2F5;-webkit-transition: background-color 0.2s,color 0.2s,-webkit-transform 0.2s;transition: background-color 0.2s,color 0.2s,transform 0.2s}body.lp-theme .full-start__button.focus,body.lp-theme .full-start__button.hover{background-color: #F2F2F5;border-color: #F2F2F5;color: #101116;-webkit-transform: scale(1.04);transform: scale(1.04)}body.lp-theme .full-start__button.button--play,body.lp-theme .full-start__button.button--priority{background: linear-gradient(135deg,rgba(255,255,255,0.22) 0%,rgba(201,204,212,0.12) 100%);border-color: rgba(255,255,255,0.2);font-weight: 600}body.lp-theme .full-start__button.button--play.focus,body.lp-theme .full-start__button.button--play.hover,body.lp-theme .full-start__button.button--priority.focus,body.lp-theme .full-start__button.button--priority.hover{background: #F2F2F5;color: #101116}.lp-btn-more{display: none !important}body.lp-theme .lp-btn-more{display: -webkit-box !important;display: -webkit-flex !important;display: flex !important}body.lp-theme .lp-btn-more svg{width: 1.6em;height: 1.6em}body.lp-theme .full-person__photo{border-radius: 50%;background-color: #22242D}body.lp-theme .full-person.focus .full-person__photo,body.lp-theme .full-person.hover .full-person__photo{box-shadow: 0 0 0 0.18em #F2F2F5}body.lp-theme .full-person__role{color: #A7A9B2}body.lp-theme .full-descr__text{line-height: 1.55;color: #D9DBE1}.lp-details__row{display: -webkit-box;display: -webkit-flex;display: flex;padding: 0.85em 1em;border-radius: 0.9em;-webkit-transition: background-color 0.18s;transition: background-color 0.18s}.lp-details__row + .lp-details__row{margin-top: 0.15em}.lp-details__row.focus,.lp-details__row.hover{background-color: rgba(255,255,255,0.08)}.lp-details__label{width: 34%;-webkit-flex-shrink: 0;flex-shrink: 0;padding-right: 1em;color: #A7A9B2}.lp-details__value{-webkit-box-flex: 1;-webkit-flex-grow: 1;flex-grow: 1;min-width: 0;color: #F2F2F5;line-height: 1.4}.lp-details__rates{display: -webkit-box;display: -webkit-flex;display: flex;-webkit-flex-wrap: wrap;flex-wrap: wrap}.lp-details__rate{margin: 0 0.6em 0.3em 0;padding: 0.2em 0.6em;border-radius: 0.5em;background-color: rgba(255,255,255,0.08)}.lp-details__rate b{color: #A7A9B2;font-size: 0.85em}.lp-details__head{margin: 1.4em 1em 0.8em;font-size: 1.2em;font-weight: 600;color: #F2F2F5}.lp-details__cast{display: -webkit-box;display: -webkit-flex;display: flex;-webkit-flex-wrap: wrap;flex-wrap: wrap;padding: 0 0.5em}.lp-person{width: 7.6em;margin: 0 0.4em 0.8em;padding: 0.5em;border-radius: 1em;text-align: center;-webkit-transition: background-color 0.18s;transition: background-color 0.18s}.lp-person.focus,.lp-person.hover{background-color: rgba(255,255,255,0.08)}.lp-person__photo{width: 5.6em;height: 5.6em;margin: 0 auto;border-radius: 50%;overflow: hidden;background-color: #22242D}.lp-person__photo img{width: 100%;height: 100%;object-fit: cover}.lp-person__photo--empty{line-height: 5.6em;font-size: 1em;font-weight: 700;color: #A7A9B2}.lp-person.focus .lp-person__photo{box-shadow: 0 0 0 0.16em #F2F2F5}.lp-person__name{margin-top: 0.5em;font-size: 0.95em;line-height: 1.25;color: #F2F2F5}.lp-person__role{margin-top: 0.2em;font-size: 0.8em;line-height: 1.2;color: #A7A9B2;overflow: hidden;white-space: nowrap;text-overflow: ellipsis}body.lp-theme .selectbox__content,body.lp-theme .settings__content,body.lp-theme .settings-input__content,body.lp-theme .modal__content{background-color: #191B24;border: 1px solid rgba(255,255,255,0.06)}@supports ((-webkit-backdrop-filter: blur(1px)) or (backdrop-filter: blur(1px))){body.lp-theme.lp-glass .selectbox__content,body.lp-theme.lp-glass .settings__content,body.lp-theme.lp-glass .modal__content{background-color: rgba(25,27,36,0.86);-webkit-backdrop-filter: blur(24px);backdrop-filter: blur(24px)}}body.lp-theme .modal__title,body.lp-theme .selectbox__title,body.lp-theme .settings__title{font-weight: 600;color: #F2F2F5}body.lp-theme .selectbox-item,body.lp-theme .settings-folder,body.lp-theme .settings-param{border-radius: 0.9em;-webkit-transition: background-color 0.18s,color 0.18s;transition: background-color 0.18s,color 0.18s}body.lp-theme .selectbox-item.focus,body.lp-theme .selectbox-item.hover,body.lp-theme .settings-folder.focus,body.lp-theme .settings-folder.hover,body.lp-theme .settings-param.focus,body.lp-theme .settings-param.hover{background-color: #F2F2F5;color: #101116}body.lp-theme .selectbox-item__subtitle,body.lp-theme .settings-param__descr{color: #A7A9B2}body.lp-theme .selectbox-item.focus .selectbox-item__subtitle,body.lp-theme .settings-param.focus .settings-param__descr{color: #4A4C55;opacity: 0.9}body.lp-theme .settings-folder.focus .settings-folder__icon svg,body.lp-theme .settings-folder.focus .settings-folder__icon img{color: #101116}body.lp-theme .simple-button{border-radius: 3em;background-color: rgba(255,255,255,0.08)}body.lp-theme .simple-button.focus,body.lp-theme .simple-button.hover{background-color: #F2F2F5;color: #101116}body.lp-theme .search-source,body.lp-theme .search__input,body.lp-theme .search-box__input{border-radius: 3em}body.lp-theme .search-source.focus,body.lp-theme .search-source.hover,body.lp-theme .search-history-key.focus{background-color: #F2F2F5;color: #101116}body.lp-theme .simple-keyboard .hg-button{border-radius: 0.6em;background-color: #22242D}body.lp-theme .simple-keyboard .hg-button.focus{background-color: #F2F2F5;color: #101116}body.lp-theme .noty__body{border-radius: 1em;background-color: #22242D;color: #F2F2F5;border: 1px solid rgba(255,255,255,0.08)}body.lp-theme .player-panel__body{background: linear-gradient(0deg,rgba(16,17,22,0.88) 0%,rgba(16,17,22,0.55) 60%,rgba(16,17,22,0) 100%)}body.lp-theme .player-panel__timeline{background-color: rgba(255,255,255,0.16)}body.lp-theme .player-panel__peding{background-color: rgba(255,255,255,0.28)}body.lp-theme .player-panel__position{background: linear-gradient(90deg,#C9CCD4 0%,#FFFFFF 100%)}body.lp-theme .player-panel__time{background-color: rgba(25,27,36,0.9);color: #F2F2F5}body.lp-theme .player-panel .button.focus,body.lp-theme .player-panel .button.hover{background-color: #F2F2F5;color: #101116}body.lp-theme .player-info__body{background: linear-gradient(180deg,rgba(16,17,22,0.8) 0%,rgba(16,17,22,0) 100%)}body.lp-noanim .lp-nav__item,body.lp-noanim .lp-nav__item::after,body.lp-noanim .lp-hero,body.lp-noanim .lp-hero__layer,body.lp-noanim .lp-hero__info,body.lp-noanim .lp-hero__dots span,body.lp-noanim.lp-theme .card__view,body.lp-noanim.lp-theme .full-start__button,body.lp-noanim.lp-theme .head__action,body.lp-noanim.lp-theme .lp-heroed>.lp-screen__scroll>.scroll__content{-webkit-transition: none !important;transition: none !important}body.lp-noanim .lp-hero__layer{-webkit-transform: none;transform: none}body.light--version.lp-theme .card.focus .card__view{-webkit-transform: none;transform: none}body.light--version .lp-hero__layer{-webkit-transition: opacity 0.6s ease;transition: opacity 0.6s ease;-webkit-transform: none;transform: none}";

    if (window.lampa_theme_ready) return;
    window.lampa_theme_ready = true;

    /* ------------------------------------------------------------------ */
    /* Язык                                                               */
    /* ------------------------------------------------------------------ */

    var LANG = {
        lp_settings_title: { ru: 'Оформление', uk: 'Оформлення', en: 'Appearance', be: 'Афармленне' },
        lp_enabled: { ru: 'Новый дизайн', uk: 'Новий дизайн', en: 'New design', be: 'Новы дызайн' },
        lp_enabled_descr: { ru: 'Графитовая тема, крупные постеры, стеклянная панель', uk: 'Графітова тема, великі постери, скляна панель', en: 'Graphite theme, large posters, glass bar', be: 'Графітавая тэма, буйныя постэры, шкляная панэль' },
        lp_nav: { ru: 'Верхняя навигация', uk: 'Верхня навігація', en: 'Top navigation', be: 'Верхняя навігацыя' },
        lp_nav_descr: { ru: 'Главная, Фильмы, Сериалы, Мультфильмы в верхней панели. Боковое меню остаётся доступным кнопкой «влево»', uk: 'Головна, Фільми, Серіали, Мультфільми у верхній панелі. Бічне меню доступне кнопкою «вліво»', en: 'Home, Movies, Series, Cartoons in the top bar. The side menu stays available with the Left key', be: 'Галоўная, Фільмы, Серыялы, Мультфільмы ў верхняй панэлі' },
        lp_hero: { ru: 'Баннер на главной', uk: 'Банер на головній', en: 'Banner on home', be: 'Банер на галоўнай' },
        lp_hero_descr: { ru: 'Большой кинематографический баннер над подборками. Применяется при следующем открытии раздела', uk: 'Великий кінематографічний банер над добірками. Застосовується при наступному відкритті розділу', en: 'Large cinematic banner above the rows. Applies the next time a section is opened', be: 'Вялікі банер над падборкамі' },
        lp_hero_interval: { ru: 'Смена баннера', uk: 'Зміна банера', en: 'Banner interval', be: 'Змена банера' },
        lp_card_size: { ru: 'Размер постеров', uk: 'Розмір постерів', en: 'Poster size', be: 'Памер постэраў' },
        lp_card_compact: { ru: 'Компактный', uk: 'Компактний', en: 'Compact', be: 'Кампактны' },
        lp_card_standard: { ru: 'Стандартный', uk: 'Стандартний', en: 'Standard', be: 'Стандартны' },
        lp_card_large: { ru: 'Крупный', uk: 'Великий', en: 'Large', be: 'Буйны' },
        lp_glass: { ru: 'Эффект стекла', uk: 'Ефект скла', en: 'Glass effect', be: 'Эфект шкла' },
        lp_glass_descr: { ru: 'Размытие под панелями. На слабых телевизорах отключите для плавности', uk: 'Розмиття під панелями. На слабких ТВ вимкніть для плавності', en: 'Blur under panels. Turn off on slow TVs for smoother scrolling', be: 'Размыццё пад панэлямі' },
        lp_sec: { ru: 'сек', uk: 'с', en: 's', be: 'с' },
        lp_more: { ru: 'Подробнее', uk: 'Детальніше', en: 'Details', be: 'Падрабязней' },
        lp_movie: { ru: 'Фильм', uk: 'Фільм', en: 'Movie', be: 'Фільм' },
        lp_series: { ru: 'Сериал', uk: 'Серіал', en: 'Series', be: 'Серыял' },
        lp_d_original: { ru: 'Оригинальное название', uk: 'Оригінальна назва', en: 'Original title', be: 'Арыгінальная назва' },
        lp_d_year: { ru: 'Год выпуска', uk: 'Рік випуску', en: 'Year', be: 'Год выпуску' },
        lp_d_genres: { ru: 'Жанры', uk: 'Жанри', en: 'Genres', be: 'Жанры' },
        lp_d_country: { ru: 'Страна', uk: 'Країна', en: 'Country', be: 'Краіна' },
        lp_d_runtime: { ru: 'Длительность', uk: 'Тривалість', en: 'Runtime', be: 'Працягласць' },
        lp_d_min: { ru: 'мин', uk: 'хв', en: 'min', be: 'хв' },
        lp_d_seasons: { ru: 'Сезоны / серии', uk: 'Сезони / серії', en: 'Seasons / episodes', be: 'Сезоны / серыі' },
        lp_d_director: { ru: 'Режиссёр', uk: 'Режисер', en: 'Director', be: 'Рэжысёр' },
        lp_d_creator: { ru: 'Создатели', uk: 'Автори', en: 'Created by', be: 'Стваральнікі' },
        lp_d_ratings: { ru: 'Рейтинги', uk: 'Рейтинги', en: 'Ratings', be: 'Рэйтынгі' },
        lp_d_status: { ru: 'Статус', uk: 'Статус', en: 'Status', be: 'Статус' },
        lp_d_budget: { ru: 'Бюджет', uk: 'Бюджет', en: 'Budget', be: 'Бюджэт' },
        lp_d_studios: { ru: 'Студии', uk: 'Студії', en: 'Studios', be: 'Студыі' },
        lp_d_cast: { ru: 'В ролях', uk: 'У ролях', en: 'Cast', be: 'У ролях' },
        lp_d_votes: { ru: 'голосов', uk: 'голосів', en: 'votes', be: 'галасоў' }
    };

    function t(key) {
        return Lampa.Lang.translate(key);
    }

    /* ------------------------------------------------------------------ */
    /* Утилиты                                                            */
    /* ------------------------------------------------------------------ */

    function bool(name, def) {
        var v = Lampa.Storage.get(name, def);
        return v === true || v === 'true';
    }

    function str(name, def) {
        var v = Lampa.Storage.get(name, def);
        return v === undefined || v === null || v === '' ? def : String(v);
    }

    function enabled() {
        return bool('lp_enabled', true);
    }

    function isTvScreen() {
        try {
            return Lampa.Platform.screen('tv');
        } catch (e) {
            return true;
        }
    }

    function year(item) {
        var d = (item.release_date || item.first_air_date || '') + '';
        return d.length >= 4 && d.slice(0, 4) !== '0000' ? d.slice(0, 4) : '';
    }

    function rating(item) {
        var imdb = parseFloat(item.imdb_rating);
        if (imdb > 0) return { source: 'IMDb', value: Math.min(imdb, 10).toFixed(1) };
        var tmdb = parseFloat(item.vote_average);
        if (tmdb > 0) return { source: 'TMDB', value: Math.min(tmdb, 10).toFixed(1) };
        return null;
    }

    function is4k(item) {
        var q = (item.quality || item.release_quality || '') + '';
        return /(^|[^0-9a-z])(4k|2160p?|uhd)([^0-9a-z]|$)/i.test(q);
    }

    function isSeries(item) {
        return Boolean(item.name || item.first_air_date || item.number_of_seasons);
    }

    function img(path, size) {
        if (!path) return '';
        if (/^https?:/i.test(path)) return path;
        try {
            return Lampa.Api.img(path, size);
        } catch (e) {
            return 'https://image.tmdb.org/t/p/' + size + path;
        }
    }

    function names(list, limit) {
        if (!list || !list.length) return '';
        var out = [];
        for (var i = 0; i < list.length && out.length < (limit || 99); i++) {
            var n = list[i] && (list[i].name || list[i].title);
            if (n) out.push(n);
        }
        return out.join(', ');
    }

    /* ------------------------------------------------------------------ */
    /* Применение настроек: классы на body                                */
    /* ------------------------------------------------------------------ */

    function apply() {
        var body = $('body');
        var on = enabled();
        var size = str('lp_card_size', 'standard');

        body.toggleClass('lp-theme', on);
        body.toggleClass('lp-nav-on', on && bool('lp_nav', true));
        body.toggleClass('lp-glass', on && bool('lp_glass', true));
        body.toggleClass('lp-noanim', !bool('animation', true));
        body.removeClass('lp-cards--compact lp-cards--standard lp-cards--large');
        body.addClass('lp-cards--' + (/^(compact|standard|large)$/.test(size) ? size : 'standard'));
        body.toggleClass('lp-tv', isTvScreen());
    }

    /* ------------------------------------------------------------------ */
    /* Верхняя навигация                                                  */
    /* ------------------------------------------------------------------ */

    var NAV = [
        { action: 'main', title: 'menu_main' },
        { action: 'movie', title: 'menu_movies' },
        { action: 'tv', title: 'menu_tv' },
        { action: 'cartoon', title: 'menu_multmovie' }
    ];

    var nav = null;

    // Тот же код, что в оригинальном меню (src/interaction/menu/menu.js) — используется,
    // только если пункт меню удалён из DOM другим плагином.
    function fallbackRoute(action) {
        var source = (Lampa.Storage.field('source') || 'tmdb') + '';
        var suffix = ' - ' + source.toUpperCase();

        if (action === 'main') {
            Lampa.Router.call('main', { title: t('title_main') + suffix });
        } else if (action === 'movie' || action === 'tv') {
            Lampa.Router.call('category', {
                url: action,
                title: (action === 'movie' ? t('menu_movies') : t('menu_tv')) + suffix,
                source: source
            });
        } else if (action === 'cartoon') {
            Lampa.Router.call('category', { url: 'movie', title: t('menu_multmovie') + suffix, genres: 16 });
        }
    }

    function navigate(action) {
        // Запускаем оригинальный пункт меню: сохраняется вся логика Lampa
        // (события menu:action для плагинов, обновление текущего раздела, родительский контроль).
        var item = $('.menu .menu__item[data-action="' + action + '"]').eq(0);
        if (item.length) item.trigger('hover:enter');
        else fallbackRoute(action);
    }

    function activeKey(object) {
        if (!object) return '';
        if (object.component === 'main') return 'main';
        if (object.component === 'category') {
            if (object.url === 'movie' && parseInt(object.genres, 10) === 16) return 'cartoon';
            if (!object.genres && object.url === 'movie') return 'movie';
            if (!object.genres && object.url === 'tv') return 'tv';
        }
        return '';
    }

    function markNav(object) {
        var key = activeKey(object);
        $('body').toggleClass('lp-on-section', Boolean(key));
        if (!nav) return;
        nav.find('.lp-nav__item').each(function () {
            var el = $(this);
            el.toggleClass('lp-nav__item--active', el.attr('data-lp-action') === key);
        });
    }

    function buildNav() {
        if (nav) return;
        var head = Lampa.Head && Lampa.Head.render ? Lampa.Head.render() : $('.head');
        var bodyEl = head.find('.head__body');
        if (!bodyEl.length) return;

        nav = $('<div class="lp-nav"></div>');

        NAV.forEach(function (n) {
            var el = $('<div class="lp-nav__item selector" data-lp-action="' + n.action + '"><span></span></div>');
            el.find('span').text(t(n.title));
            el.on('hover:enter', function () {
                navigate(n.action);
            });
            nav.append(el);
        });

        var title = bodyEl.find('.head__title');
        if (title.length) title.before(nav);
        else bodyEl.append(nav);

        var active = Lampa.Activity.active && Lampa.Activity.active();
        markNav(active);
    }

    /* ------------------------------------------------------------------ */
    /* Кинематографический баннер (main / category)                       */
    /* ------------------------------------------------------------------ */

    var NEW_LINE = /новинк|новое|нове|new|now playing|in theat|в прокат|у прокат|кинозал|кінозал|premiere|прем.?єр|премьер|сейчас в кино/i;

    function Hero(comp) {
        this.comp = comp;
        this.items = [];
        this.index = -1;
        this.layer = 0;
        this.timer = null;
        this.alive = true;
        this.playing = false;

        this.el = $(
            '<div class="lp-hero lp-hero--empty">' +
                '<div class="lp-hero__layer"></div>' +
                '<div class="lp-hero__layer"></div>' +
                '<div class="lp-hero__shade"></div>' +
                '<div class="lp-hero__info">' +
                    '<div class="lp-hero__meta"></div>' +
                    '<div class="lp-hero__title"></div>' +
                    '<div class="lp-hero__descr"></div>' +
                    '<div class="lp-hero__dots"></div>' +
                '</div>' +
            '</div>'
        );

        // Баннер не фокусируется и не содержит кнопок: навигация пультом остаётся в подборках.
        this.layers = this.el.find('.lp-hero__layer');
        this.info = this.el.find('.lp-hero__info');
    }

    Hero.prototype.feed = function (lines) {
        if (!this.alive || !lines || !lines.length) return;

        var seen = {};
        var pool = [];

        for (var i = 0; i < this.items.length; i++) seen[this.items[i].id] = true;

        for (var l = 0; l < lines.length && pool.length + this.items.length < 8; l++) {
            var res = lines[l] && lines[l].results;
            if (!res || !res.length) continue;

            for (var r = 0; r < res.length && pool.length + this.items.length < 8; r++) {
                var it = res[r];
                if (!it || !it.id || seen[it.id] || !it.backdrop_path) continue;
                if (!(it.title || it.name)) continue;
                seen[it.id] = true;
                pool.push(it);
                // не больше двух баннеров из одной подборки — разнообразнее
                if (pool.filter(function (p) { return res.indexOf(p) >= 0; }).length >= 2) break;
            }
        }

        if (!pool.length) return;

        var first = !this.items.length;
        this.items = this.items.concat(pool);
        this.renderDots();

        if (first) {
            this.el.removeClass('lp-hero--empty');
            $(this.comp.render(true)).addClass('lp-heroed');
            this.show(0);
            this.play();
        }
    };

    Hero.prototype.renderDots = function () {
        var dots = this.el.find('.lp-hero__dots').empty();
        for (var i = 0; i < this.items.length; i++) dots.append('<span></span>');
        this.markDot();
    };

    Hero.prototype.markDot = function () {
        var idx = this.index;
        this.el.find('.lp-hero__dots span').each(function (i) {
            $(this).toggleClass('active', i === idx);
        });
    };

    Hero.prototype.show = function (index) {
        var self = this;
        var item = this.items[index];
        if (!item) return;

        var url = img(item.backdrop_path, 'w1280');
        var picture = new Image();

        picture.onload = function () {
            if (!self.alive) return;

            self.index = index;
            self.layer = self.layer ? 0 : 1;

            var next = self.layers.eq(self.layer);
            var prev = self.layers.eq(self.layer ? 0 : 1);

            next.css('background-image', 'url("' + url + '")');
            // принудительный reflow, чтобы переход opacity сработал на старых движках
            void next[0].offsetWidth;
            next.addClass('lp-hero__layer--on');
            prev.removeClass('lp-hero__layer--on');

            self.info.addClass('lp-hero__info--out');

            setTimeout(function () {
                if (!self.alive) return;
                self.fill(item);
                self.info.removeClass('lp-hero__info--out');
                self.markDot();
            }, 260);
        };

        picture.onerror = function () {
            // битое изображение — убираем из ротации
            self.items.splice(index, 1);
            self.renderDots();
            if (!self.items.length) {
                self.el.addClass('lp-hero--empty');
                $(self.comp.render(true)).removeClass('lp-heroed');
                self.stop();
            }
        };

        picture.src = url;
    };

    Hero.prototype.fill = function (item) {
        var meta = [];
        var y = year(item);
        var r = rating(item);

        meta.push('<span class="lp-hero__type">' + t(isSeries(item) ? 'lp_series' : 'lp_movie') + '</span>');
        if (y) meta.push('<span>' + y + '</span>');
        if (r) meta.push('<span class="lp-hero__rate"><b>' + r.source + '</b> ' + r.value + '</span>');
        if (is4k(item)) meta.push('<span class="lp-badge-4k">4K</span>');

        this.el.find('.lp-hero__meta').html(meta.join('<i></i>'));
        var name = item.title || item.name || '';
        this.el.find('.lp-hero__title').text(name).toggleClass('lp-hero__title--long', name.length > 22);

        var descr = (item.overview || '') + '';
        if (descr.length > 220) descr = descr.slice(0, 217).replace(/\s+\S*$/, '') + '…';
        this.el.find('.lp-hero__descr').text(descr);
    };

    Hero.prototype.play = function () {
        var self = this;
        this.stop();
        if (!this.alive || this.items.length < 2) return;

        var sec = parseInt(str('lp_hero_interval', '8'), 10) || 8;

        this.playing = true;
        this.timer = setInterval(function () {
            if (document.hidden) return;
            if (self.el.hasClass('lp-hero--collapsed') && isTvScreen()) return;
            self.show((self.index + 1) % self.items.length);
        }, sec * 1000);
    };

    Hero.prototype.stop = function () {
        this.playing = false;
        clearInterval(this.timer);
        this.timer = null;
    };

    Hero.prototype.sync = function () {
        var active = this.comp.active || 0;
        var collapsed = active > 0;
        this.el.toggleClass('lp-hero--collapsed', collapsed);
        $(this.comp.render(true)).toggleClass('lp-heroed--collapsed', collapsed);
    };

    Hero.prototype.destroy = function () {
        this.alive = false;
        this.stop();
        this.el.remove();
    };

    function markLine(item, data) {
        try {
            var el = $(item.render(true));
            el.addClass('lp-line');
            if (data && data.title && NEW_LINE.test(data.title + '')) el.addClass('lp-line--new');
        } catch (e) {}
    }

    function attachScreen(object) {
        var slide = object && object.activity;
        var comp = slide && slide.component;

        if (!comp || typeof comp.use !== 'function' || !comp.scroll || !comp.render) return;
        if (comp.lp_attached) return;
        comp.lp_attached = true;

        var root = $(comp.render(true));
        root.addClass('lp-screen');

        try {
            $(comp.scroll.render(true)).addClass('lp-screen__scroll');
        } catch (e) {}

        var hero = null;

        if (enabled() && bool('lp_hero', true)) {
            hero = new Hero(comp);
            root.prepend(hero.el);
        }

        function hookLine(item, data) {
            markLine(item, data);
            if (hero && typeof item.use === 'function') {
                item.use({
                    onToggle: function () {
                        hero.sync();
                    }
                });
            }
        }

        comp.use({
            onAppend: function (item, data) {
                hookLine(item, data);
            },
            onBuild: function (data) {
                if (hero) hero.feed(data);
            },
            onDown: function () {
                if (hero) hero.sync();
            },
            onUp: function () {
                if (hero) hero.sync();
            },
            onStart: function () {
                if (hero) {
                    hero.sync();
                    hero.play();
                }
            },
            onPause: function () {
                if (hero) hero.stop();
            },
            onDestroy: function () {
                if (hero) hero.destroy();
            }
        });

        // Плагин загружен после того, как экран уже построен
        if (comp.items && comp.items.length) {
            var lines = [];
            comp.items.forEach(function (item) {
                hookLine(item, item.data);
                if (item.data) lines.push(item.data);
            });
            if (hero) {
                hero.feed(lines);
                hero.sync();
            }
        }
    }

    /* ------------------------------------------------------------------ */
    /* Карточки: рейтинг, 4K                                              */
    /* ------------------------------------------------------------------ */

    function decorateCard(card) {
        var data = card.data || {};
        var root = $(card.html);
        var view = root.find('.card__view');

        if (!view.length || root.hasClass('card--lp')) return;

        root.addClass('card--lp');

        var r = rating(data);
        if (r) {
            var badge = $('<div class="card__lp-rate"><b></b><span></span></div>');
            badge.find('b').text(r.source);
            badge.find('span').text(r.value);
            badge.toggleClass('card__lp-rate--imdb', r.source === 'IMDb');
            view.append(badge);
        }

        if (is4k(data)) view.append('<div class="card__lp-4k lp-badge-4k">4K</div>');
    }

    function patchCards() {
        if (!Lampa.Maker || typeof Lampa.Maker.map !== 'function') return false;

        var map;
        try {
            map = Lampa.Maker.map('Card');
        } catch (e) {
            return false;
        }

        // Модуль Ratting входит в базовый набор модулей карточки (src/interaction/card/module)
        var mod = map && (map.Ratting || map.Rating);
        if (!mod || mod.lp_patched) return Boolean(mod);

        var original = mod.onCreate;

        mod.onCreate = function () {
            if (typeof original === 'function') original.apply(this, arguments);
            try {
                decorateCard(this);
            } catch (e) {}
        };

        mod.lp_patched = true;
        return true;
    }

    /* ------------------------------------------------------------------ */
    /* Страница фильма: кнопка «Подробнее»                                */
    /* ------------------------------------------------------------------ */

    function row(label, value) {
        var el = $('<div class="lp-details__row selector"><div class="lp-details__label"></div><div class="lp-details__value"></div></div>');
        el.find('.lp-details__label').text(label);
        if (value && value.jquery) el.find('.lp-details__value').append(value);
        else el.find('.lp-details__value').text(value);
        return el;
    }

    function openDetails(data, back) {
        var m = data.movie || {};
        var persons = data.persons || {};
        var html = $('<div class="lp-details"></div>');
        var original = m.original_title || m.original_name;
        var title = m.title || m.name || '';
        var y = year(m);

        if (original && original !== title) html.append(row(t('lp_d_original'), original));
        if (y) html.append(row(t('lp_d_year'), y));
        if (m.genres && m.genres.length) html.append(row(t('lp_d_genres'), names(m.genres)));

        var countries = names(m.production_countries) || (m.origin_country || []).join(', ');
        if (countries) html.append(row(t('lp_d_country'), countries));

        var runtime = m.runtime || (m.episode_run_time && m.episode_run_time[0]);
        if (runtime) html.append(row(t('lp_d_runtime'), runtime + ' ' + t('lp_d_min')));

        if (m.number_of_seasons) {
            html.append(row(t('lp_d_seasons'), m.number_of_seasons + (m.number_of_episodes ? ' / ' + m.number_of_episodes : '')));
        }

        var directors = (persons.crew || []).filter(function (p) {
            return p.job === 'Director';
        });
        if (directors.length) html.append(row(t('lp_d_director'), names(directors, 3)));
        else if (m.created_by && m.created_by.length) html.append(row(t('lp_d_creator'), names(m.created_by, 3)));

        var rates = $('<div class="lp-details__rates"></div>');
        function rate(src, val, extra) {
            var v = parseFloat(val);
            if (!(v > 0)) return;
            var el = $('<span class="lp-details__rate"><b></b> <span></span></span>');
            el.find('b').text(src);
            el.find('span').text(Math.min(v, 10).toFixed(1) + (extra ? ' · ' + extra : ''));
            rates.append(el);
        }
        rate('IMDb', m.imdb_rating);
        rate('TMDB', m.vote_average, m.vote_count ? m.vote_count + ' ' + t('lp_d_votes') : '');
        rate('KP', m.kp_rating);
        if (rates.children().length) html.append(row(t('lp_d_ratings'), rates));

        if (m.status) html.append(row(t('lp_d_status'), m.status));
        if (m.budget > 0) html.append(row(t('lp_d_budget'), '$' + String(m.budget).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')));

        var studios = names(m.production_companies || m.networks, 3);
        if (studios) html.append(row(t('lp_d_studios'), studios));

        var cast = (persons.cast || []).slice(0, 12);
        if (cast.length) {
            var castBox = $('<div class="lp-details__cast"></div>');
            html.append('<div class="lp-details__head"></div>');
            html.find('.lp-details__head').last().text(t('lp_d_cast'));

            cast.forEach(function (p) {
                var photo = p.profile_path ? img(p.profile_path, 'w185') : (p.img || '');
                var el = $('<div class="lp-person selector"><div class="lp-person__photo"></div><div class="lp-person__name"></div><div class="lp-person__role"></div></div>');
                if (photo) el.find('.lp-person__photo').append($('<img>').attr('src', photo));
                else el.find('.lp-person__photo').addClass('lp-person__photo--empty').text(((p.name || '?') + '').charAt(0));
                el.find('.lp-person__name').text(p.name || '');
                el.find('.lp-person__role').text(p.character || '');
                el.on('hover:enter', function () {
                    Lampa.Modal.close();
                    Lampa.Router.call('actor', p);
                });
                castBox.append(el);
            });

            html.append(castBox);
        }

        Lampa.Modal.open({
            title: title,
            html: html,
            size: 'medium',
            mask: true,
            onBack: function () {
                Lampa.Modal.close();
                back();
            }
        });
    }

    function decorateFull(e) {
        var body = e.body;
        if (!body || !body.find) return;

        body.addClass('lp-full');

        var buttons = body.find('.full-start-new__buttons');
        if (!buttons.length || buttons.find('.lp-btn-more').length) return;

        var btn = $(
            '<div class="full-start__button selector lp-btn-more">' +
                '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
                    '<circle cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="2"/>' +
                    '<path d="M12 10.5v6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' +
                    '<circle cx="12" cy="7.4" r="1.3" fill="currentColor"/>' +
                '</svg>' +
                '<span></span>' +
            '</div>'
        );

        btn.find('span').text(t('lp_more'));

        // Запоминаем кнопку как последнюю в блоке кнопок (как это делает start.js для своих
        // кнопок), чтобы после закрытия окна фокус вернулся именно на неё.
        btn.on('hover:focus hover:enter hover:hover hover:touch', function () {
            var items = (e.link && e.link.items) || [];
            for (var i = 0; i < items.length; i++) {
                if (items[i] && items[i].html && $(items[i].html).find(btn).length) {
                    items[i].last = btn[0];
                    break;
                }
            }
        });

        btn.on('hover:enter', function () {
            openDetails(e.data || {}, function () {
                Lampa.Controller.toggle('content');
            });
        });

        var options = buttons.find('.button--options');
        if (options.length) options.before(btn);
        else buttons.append(btn);
    }

    /* ------------------------------------------------------------------ */
    /* Настройки (оригинальная система Lampa.SettingsApi)                 */
    /* ------------------------------------------------------------------ */

    var ICON = '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<rect x="2.5" y="4" width="19" height="13" rx="2.5" stroke="currentColor" stroke-width="2"/>' +
        '<path d="M8 21h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M6.5 13.5l3.2-3.6 2.6 2.4 4.2-4.8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>';

    function addSettings() {
        if (!Lampa.SettingsApi) return;

        var C = 'lp_theme';

        Lampa.SettingsApi.addComponent({ component: C, name: t('lp_settings_title'), icon: ICON });

        Lampa.SettingsApi.addParam({
            component: C,
            param: { name: 'lp_enabled', type: 'trigger', default: true },
            field: { name: t('lp_enabled'), description: t('lp_enabled_descr') },
            onChange: apply
        });

        Lampa.SettingsApi.addParam({
            component: C,
            param: { name: 'lp_nav', type: 'trigger', default: true },
            field: { name: t('lp_nav'), description: t('lp_nav_descr') },
            onChange: apply
        });

        Lampa.SettingsApi.addParam({
            component: C,
            param: { name: 'lp_hero', type: 'trigger', default: true },
            field: { name: t('lp_hero'), description: t('lp_hero_descr') },
            onChange: apply
        });

        var sec = t('lp_sec');
        var intervals = {};
        ['6', '8', '12', '20'].forEach(function (s) {
            intervals[s] = s + ' ' + sec;
        });

        Lampa.SettingsApi.addParam({
            component: C,
            param: { name: 'lp_hero_interval', type: 'select', values: intervals, default: '8' },
            field: { name: t('lp_hero_interval') },
            onChange: apply
        });

        Lampa.SettingsApi.addParam({
            component: C,
            param: {
                name: 'lp_card_size',
                type: 'select',
                values: { compact: t('lp_card_compact'), standard: t('lp_card_standard'), large: t('lp_card_large') },
                default: 'standard'
            },
            field: { name: t('lp_card_size') },
            onChange: apply
        });

        Lampa.SettingsApi.addParam({
            component: C,
            param: { name: 'lp_glass', type: 'trigger', default: true },
            field: { name: t('lp_glass'), description: t('lp_glass_descr') },
            onChange: apply
        });
    }

    /* ------------------------------------------------------------------ */
    /* Запуск                                                             */
    /* ------------------------------------------------------------------ */

    function injectCss() {
        if (document.getElementById('lp-theme-css')) return;
        var style = document.createElement('style');
        style.id = 'lp-theme-css';
        style.textContent = CSS;
        document.head.appendChild(style);
    }

    function onActivity(e) {
        if (e.type === 'init' && (e.component === 'main' || e.component === 'category')) {
            try {
                attachScreen(e.object);
            } catch (err) {
                console.warn('Lampa theme', 'attach error:', err && err.message);
            }
        }
        if (e.type === 'start') markNav(e.object);
    }

    function onFull(e) {
        if (e.type !== 'complite' || !enabled()) return;
        try {
            decorateFull(e);
        } catch (err) {
            console.warn('Lampa theme', 'full error:', err && err.message);
        }
    }

    function ready() {
        apply();
        addSettings();
        buildNav();

        // Экран, открытый до загрузки плагина
        var active = Lampa.Activity.active && Lampa.Activity.active();
        if (active && (active.component === 'main' || active.component === 'category')) {
            try {
                attachScreen(active);
            } catch (err) {}
        }
        markNav(active);

        Lampa.Storage.listener.follow('change', function (e) {
            if (e && e.name && (/^lp_/.test(e.name) || e.name === 'animation')) apply();
        });
    }

    function boot() {
        Lampa.Lang.add(LANG);
        injectCss();
        patchCards();

        // Подписки до готовности приложения: первый экран создаётся раньше события ready
        Lampa.Listener.follow('activity', onActivity);
        Lampa.Listener.follow('full', onFull);

        if (window.appready) ready();
        else {
            Lampa.Listener.follow('app', function (e) {
                if (e.type === 'ready') ready();
            });
        }

        window.lampa_theme = { version: VERSION, apply: apply };
    }

    if (window.Lampa && Lampa.Listener) boot();
    else {
        // Плагин подключён раньше ядра — ждём появления Lampa
        var tries = 0;
        var wait = setInterval(function () {
            if (window.Lampa && Lampa.Listener && Lampa.Lang) {
                clearInterval(wait);
                boot();
            } else if (++tries > 200) clearInterval(wait);
        }, 50);
    }
})();
