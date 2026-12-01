tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        heading: ['Playfair Display', 'serif'],
        body: ['Plus Jakarta Sans', 'sans-serif']
      },
      colors: {
        cream: '#FFF7FF',
        plum: '#3B3245',
        mauve: '#524345',
        pastelLavender: '#ECE8FA',
        pastelRose: '#FDE8EE',
        pastelMint: '#DDF3EA',
        pastelPeach: '#FFF0E5',
        pastelButter: '#FFDEA5'
      },
      boxShadow: {
        soft: '0 10px 30px -5px rgba(54, 44, 62, 0.06), 0 4px 12px -2px rgba(54, 44, 62, 0.03)',
        cardHover: '0 18px 36px -8px rgba(54, 44, 62, 0.11), 0 6px 16px -4px rgba(54, 44, 62, 0.05)'
      }
    }
  }
};