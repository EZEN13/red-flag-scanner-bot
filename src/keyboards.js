export const mainMenuKeyboard = {
  inline_keyboard: [
    [{ text: '📸 Сканировать скрин', callback_data: 'scan_photo' }],
    [{ text: '🗣 Описать ситуацию', callback_data: 'describe_situation' }],
    [{ text: 'ℹ️ Как это работает?', callback_data: 'how_it_works' }],
  ],
};

export const afterVerdictKeyboard = {
  inline_keyboard: [
    [{ text: '🔄 Новый разбор', callback_data: 'new_analysis' }],
    [{ text: '📣 Поделиться', switch_inline_query: 'Попробуй Red Flag Scanner — бот, который видит манипуляции насквозь! 🚩' }],
  ],
};
