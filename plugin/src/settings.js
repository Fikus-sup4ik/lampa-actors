// Налаштування плагіна (етап b додасть Telegram, етап d — експорт/імпорт)
import { t } from './lang'

export function init(icon) {
    Lampa.SettingsApi.addComponent({ component: 'actors', name: t('actors_settings'), icon: icon })
}
