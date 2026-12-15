// All examples are local fiction. No contact information, credentials or API calls.
export const tasks = [
  {
    href: '/services/send-money/',
    label: 'Send money', tab: 'Send',
    icon: '<path d="M3 8h17l-5-5M21 16H4l5 5"/>',
    request: 'Send ₦5,000 to Mum.',
    review: 'Send ₦5,000 from your Billy wallet to Mum’s bank account?',
    receipt: '₦5,000 sent to Mum.'
  },
  {
    href: '/services/airtime-data/',
    label: 'Airtime & data', tab: 'Data',
    icon: '<rect x="5.5" y="2" width="13" height="20" rx="2.5"/><path d="M10.5 18.5h3"/>',
    request: 'Buy ₦1,500 of data for my phone.',
    review: 'Spend ₦1,500 from your Billy wallet on data for your number?',
    receipt: '₦1,500 data purchase complete.'
  },
  {
    href: '/services/electricity/',
    label: 'Electricity', tab: 'Electricity',
    icon: '<path d="M14 2 4 14h7l-1 8L20 10h-7z"/>',
    request: 'Buy ₦10,000 of electricity for home.',
    review: 'Pay ₦10,000 from your Billy wallet for your home prepaid meter?',
    receipt: '₦10,000 payment complete for your home meter.'
  },
  {
    href: '/services/tv/',
    label: 'TV subscriptions', tab: 'TV',
    icon: '<rect x="2" y="6" width="20" height="14" rx="2.5"/><path d="m8 2 4 4 4-4M7 22h0m10 0h0"/>',
    request: 'Renew my TV subscription.',
    review: 'Renew your family plan for ₦8,000 from your Billy wallet?',
    receipt: 'Family plan renewed for ₦8,000.'
  },
  {
    href: '/services/crypto/',
    label: 'Crypto', tab: 'Crypto',
    icon: '<circle cx="12" cy="12" r="10"/><path d="M8 7h6a2.5 2.5 0 0 1 0 5H9.5h5a2.5 2.5 0 0 1 0 5H8M9.5 7v10M11 5v2m2.5-2v2M11 17v2m2.5-2v2"/>',
    request: 'How can I convert USDT to naira?',
    review: 'Choose BTC or USDT and enter an amount in chat. Review the rate and naira amount before confirming.',
    action: 'Show outcome',
    receipt: 'Conversion complete. Naira added to your Billy wallet.'
  },
  {
    href: '/wallet/',
    label: 'Wallet', tab: 'Balance',
    icon: '<path d="M20 9V7H5a2 2 0 0 1-.4-4L17 2v5M3 5v14a2 2 0 0 0 2 2h15v-5"/><path d="M22 10h-5a3 3 0 1 0 0 6h5zM17 13h.1"/>',
    request: 'What’s my wallet balance?',
    review: 'Your Billy wallet holds money for transfers and bills. Would you like to see the available balance?',
    action: 'Show balance',
    receipt: 'Available balance · ₦24,500'
  }
]
