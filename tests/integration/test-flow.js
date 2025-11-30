// Integration test for the complete flow
// Tests: Gmail → Email Parser → Sheets Writer

const fs = require('fs');
const path = require('path');

// Mock email data
const mockEmail = {
  id: 'test-message-123',
  subject: '【食べログ】ご予約受付のお知らせ',
  from: 'noreply@tabelog.com',
  date: '2025-11-30T10:00:00Z',
  body: fs.readFileSync(
    path.join(__dirname, '../../tests/email-samples/tabelog-sample1.txt'),
    'utf-8'
  )
};

async function testIntegration() {
  console.log('=== 統合テスト開始 ===\n');
  
  // Step 1: Test email parsing
  console.log('Step 1: Email Parser テスト');
  const { parse } = require('../../src/functions/email-parser/index');
  const parsed = parse(mockEmail.body);
  
  console.log('解析結果:', JSON.stringify(parsed, null, 2));
  
  if (!parsed.reservation || !parsed.reservation.reservationTime) {
    console.error('❌ 解析失敗');
    process.exit(1);
  }
  
  console.log('✅ Email Parser OK\n');
  
  // Step 2: Test reservation email detection
  console.log('Step 2: 予約メール判定テスト');
  const { isReservationEmail } = require('../../src/functions/gmail-watcher/index');
  const isReservation = isReservationEmail(mockEmail);
  
  console.log('予約メール判定:', isReservation);
  
  if (!isReservation) {
    console.error('❌ 予約メール判定失敗');
    process.exit(1);
  }
  
  console.log('✅ 予約メール判定 OK\n');
  
  // Step 3: Test Sheets Writer (without actual write)
  console.log('Step 3: Sheets Writer 構造テスト');
  const { appendReservation } = require('../../src/functions/sheets-writer/index');
  
  // Check if function exists
  if (typeof appendReservation !== 'function') {
    console.error('❌ appendReservation function not found');
    process.exit(1);
  }
  
  console.log('✅ Sheets Writer 構造 OK\n');
  
  // Step 4: Test orchestration logic (without external dependencies)
  console.log('Step 4: Orchestration ロジックテスト');
  
  // Simulate orchestration flow
  const reservation = parsed.reservation;
  
  console.log('予約データ構造確認:');
  console.log('- 予約日:', reservation.reservationDate || '未設定');
  console.log('- 時刻:', reservation.reservationTime);
  console.log('- 氏名:', reservation.customerName);
  console.log('- 人数:', reservation.numberOfGuests);
  console.log('- アレルギー:', reservation.allergies);
  console.log('- ソース:', parsed.source);
  
  if (!reservation.reservationTime || !reservation.customerName) {
    console.error('❌ 必須フィールド不足');
    process.exit(1);
  }
  
  console.log('✅ Orchestration ロジック OK\n');
  
  console.log('=== 統合テスト完了 ===');
  console.log('✅ すべてのテストが成功しました');
  console.log('');
  console.log('次のステップ:');
  console.log('1. Gmail OAuth認証を設定');
  console.log('2. Sheets API認証を設定');
  console.log('3. 実際のメールで動作確認');
}

// Run test
testIntegration().catch(err => {
  console.error('❌ テスト失敗:', err);
  process.exit(1);
});
