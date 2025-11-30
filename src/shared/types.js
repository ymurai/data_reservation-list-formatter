/**
 * 予約情報の型定義
 */

/**
 * @typedef {Object} Reservation
 * @property {string} id - 予約ID
 * @property {string} reservationDate - 予約日 (YYYY-MM-DD形式)
 * @property {string} reservationTime - 予約時間 (HH:mm形式)
 * @property {string} customerName - 予約者名
 * @property {number} numberOfGuests - 人数
 * @property {string} allergies - アレルギー情報
 * @property {string} notes - その他備考
 * @property {string} source - 予約元 (tabelog, gurunavi, manual)
 * @property {Date} createdAt - 作成日時
 * @property {Date} updatedAt - 更新日時
 */

/**
 * @typedef {Object} ParsedEmail
 * @property {string} from - 送信元メールアドレス
 * @property {string} subject - 件名
 * @property {string} body - 本文
 * @property {Date} receivedDate - 受信日時
 * @property {Reservation} reservation - 解析された予約情報
 */

module.exports = {};
