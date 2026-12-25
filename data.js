/* VyaparAI — Seed Data, Bilingual Dictionary (EN/HI), Voice Parser & Decision Engine
 * Every calculation reads deterministically from the store's recorded data (PPT Slide 11).
 */

window.VYAPAR_DATA = (function () {
  const TODAY = new Date();
  const fmtDateOffset = (daysAgo) => {
    const d = new Date(TODAY);
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().slice(0, 10);
  };
  const isoHoursAgo = (hoursAgo) => {
    const d = new Date(TODAY.getTime() - hoursAgo * 3600 * 1000);
    return d.toISOString();
  };

  function createSeedState() {
    const todayStr = fmtDateOffset(0);
    return {
      meta: {
        shopName: 'Sharma Kirana Store',
        ownerName: 'Rajesh Sharma',
        location: 'Model Town, Delhi',
        language: 'en',
        localOnlyConsent: true,
        isSampleData: true,
        lastSavedAt: new Date().toISOString()
      },
      products: [
        { id: 'p_milk', name: 'Toned Milk 500ml', nameHi: 'टोन्ड दूध 500ml', category: 'Dairy', unit: 'packet', stock: 8, minStock: 15, costPrice: 26, sellPrice: 28, avgDailySales: 20, lastWeekDailyAvg: 21, leadTimeDays: 1, daysSinceLastSale: 0, updatedAt: isoHoursAgo(2) },
        { id: 'p_bread', name: 'White Bread 400g', nameHi: 'सफेद ब्रेड 400g', category: 'Dairy & Bakery', unit: 'pack', stock: 5, minStock: 10, costPrice: 32, sellPrice: 40, avgDailySales: 11, lastWeekDailyAvg: 12, leadTimeDays: 1, daysSinceLastSale: 0, updatedAt: isoHoursAgo(3) },
        { id: 'p_maggi', name: 'Maggi Noodles 70g', nameHi: 'मैगी नूडल्स 70g', category: 'Instant Food', unit: 'pack', stock: 22, minStock: 25, costPrice: 12, sellPrice: 14, avgDailySales: 16, lastWeekDailyAvg: 18, leadTimeDays: 2, daysSinceLastSale: 0, updatedAt: isoHoursAgo(4) },
        { id: 'p_salt', name: 'Tata Salt 1kg', nameHi: 'टाटा नमक 1kg', category: 'Staples', unit: 'pack', stock: 18, minStock: 10, costPrice: 20, sellPrice: 28, avgDailySales: 4, lastWeekDailyAvg: 4.2, leadTimeDays: 2, daysSinceLastSale: 0, updatedAt: isoHoursAgo(6) },
        { id: 'p_oil', name: 'Fortune Oil 1L', nameHi: 'फॉर्च्यून तेल 1L', category: 'Staples', unit: 'pouch', stock: 4, minStock: 8, costPrice: 138, sellPrice: 155, avgDailySales: 5, lastWeekDailyAvg: 5.5, leadTimeDays: 2, daysSinceLastSale: 0, updatedAt: isoHoursAgo(5) },
        { id: 'p_atta', name: 'Aashirvaad Atta 5kg', nameHi: 'आशीर्वाद आटा 5kg', category: 'Staples', unit: 'bag', stock: 9, minStock: 6, costPrice: 225, sellPrice: 255, avgDailySales: 2.5, lastWeekDailyAvg: 3, leadTimeDays: 2, daysSinceLastSale: 1, updatedAt: isoHoursAgo(12) },
        { id: 'p_parleg', name: 'Parle-G Gold 100g', nameHi: 'पार्ले-जी बिस्कुट', category: 'Snacks', unit: 'pack', stock: 38, minStock: 20, costPrice: 8.5, sellPrice: 10, avgDailySales: 14, lastWeekDailyAvg: 15, leadTimeDays: 2, daysSinceLastSale: 0, updatedAt: isoHoursAgo(2) },
        { id: 'p_tea', name: 'Red Label Tea 250g', nameHi: 'रेड लेबल चाय 250g', category: 'Beverages', unit: 'box', stock: 14, minStock: 6, costPrice: 132, sellPrice: 155, avgDailySales: 1.5, lastWeekDailyAvg: 1.8, leadTimeDays: 3, daysSinceLastSale: 1, updatedAt: isoHoursAgo(18) },
        { id: 'p_rice', name: 'Basmati Rice 1kg', nameHi: 'बासमती चावल 1kg', category: 'Staples', unit: 'pack', stock: 0, minStock: 8, costPrice: 86, sellPrice: 105, avgDailySales: 4, lastWeekDailyAvg: 4.5, leadTimeDays: 2, daysSinceLastSale: 2, updatedAt: isoHoursAgo(30) },
        { id: 'p_dal', name: 'Toor Dal 1kg', nameHi: 'अरहर दाल 1kg', category: 'Staples', unit: 'pack', stock: 12, minStock: 8, costPrice: 142, sellPrice: 165, avgDailySales: 3.1, lastWeekDailyAvg: 3.4, leadTimeDays: 2, daysSinceLastSale: 0, updatedAt: isoHoursAgo(7) },
        { id: 'p_coke', name: 'Coca-Cola 750ml', nameHi: 'कोका-कोला 750ml', category: 'Beverages', unit: 'bottle', stock: 10, minStock: 12, costPrice: 33, sellPrice: 40, avgDailySales: 6, lastWeekDailyAvg: 9, leadTimeDays: 1, daysSinceLastSale: 0, updatedAt: isoHoursAgo(5) },
        { id: 'p_surf', name: 'Surf Excel 1kg', nameHi: 'सर्फ एक्सेल 1kg', category: 'Household', unit: 'pack', stock: 6, minStock: 6, costPrice: 112, sellPrice: 132, avgDailySales: 2.2, lastWeekDailyAvg: 2.6, leadTimeDays: 3, daysSinceLastSale: 1, updatedAt: isoHoursAgo(14) },
        { id: 'p_haldi', name: 'MDH Haldi 200g', nameHi: 'एमडीएच हल्दी 200g', category: 'Spices', unit: 'box', stock: 16, minStock: 5, costPrice: 58, sellPrice: 72, avgDailySales: 0.8, lastWeekDailyAvg: 0.9, leadTimeDays: 4, daysSinceLastSale: 3, updatedAt: isoHoursAgo(48) },
        { id: 'p_dettol', name: 'Dettol Soap 4-Pack', nameHi: 'डेटॉल साबुन (4 पैक)', category: 'Personal Care', unit: 'set', stock: 11, minStock: 4, costPrice: 118, sellPrice: 142, avgDailySales: 0.2, lastWeekDailyAvg: 0.5, leadTimeDays: 4, daysSinceLastSale: 16, updatedAt: isoHoursAgo(120) },
        { id: 'p_harpic', name: 'Harpic Cleaner 1L', nameHi: 'हार्पिक क्लीनर 1L', category: 'Household', unit: 'bottle', stock: 9, minStock: 3, costPrice: 168, sellPrice: 199, avgDailySales: 0.1, lastWeekDailyAvg: 0.4, leadTimeDays: 4, daysSinceLastSale: 21, updatedAt: isoHoursAgo(160) },
        { id: 'p_jam', name: 'Kissan Jam 500g', nameHi: 'किसान जैम 500g', category: 'Breakfast', unit: 'jar', stock: 7, minStock: 2, costPrice: 145, sellPrice: 175, avgDailySales: 0.1, lastWeekDailyAvg: 0.3, leadTimeDays: 4, daysSinceLastSale: 19, updatedAt: isoHoursAgo(140) }
      ],
      sales: [
        {
          id: 's_101', date: todayStr, time: '08:15', paymentMode: 'Cash', source: 'POS',
          items: [
            { productId: 'p_milk', name: 'Toned Milk 500ml', qty: 6, price: 28, cost: 26 },
            { productId: 'p_bread', name: 'White Bread 400g', qty: 3, price: 40, cost: 32 }
          ], total: 288, grossProfit: 36
        },
        {
          id: 's_102', date: todayStr, time: '09:42', paymentMode: 'UPI', source: 'Voice',
          items: [
            { productId: 'p_maggi', name: 'Maggi Noodles 70g', qty: 5, price: 14, cost: 12 },
            { productId: 'p_parleg', name: 'Parle-G Gold 100g', qty: 4, price: 10, cost: 8.5 },
            { productId: 'p_salt', name: 'Tata Salt 1kg', qty: 2, price: 28, cost: 20 }
          ], total: 166, grossProfit: 32
        },
        {
          id: 's_103', date: todayStr, time: '11:20', paymentMode: 'Cash', source: 'POS',
          items: [
            { productId: 'p_oil', name: 'Fortune Oil 1L', qty: 2, price: 155, cost: 138 },
            { productId: 'p_atta', name: 'Aashirvaad Atta 5kg', qty: 1, price: 255, cost: 225 },
            { productId: 'p_dal', name: 'Toor Dal 1kg', qty: 2, price: 165, cost: 142 }
          ], total: 895, grossProfit: 110
        },
        {
          id: 's_104', date: todayStr, time: '12:55', paymentMode: 'UPI', source: 'Local Order',
          items: [
            { productId: 'p_milk', name: 'Toned Milk 500ml', qty: 4, price: 28, cost: 26 },
            { productId: 'p_coke', name: 'Coca-Cola 750ml', qty: 3, price: 40, cost: 33 },
            { productId: 'p_tea', name: 'Red Label Tea 250g', qty: 1, price: 155, cost: 132 }
          ], total: 387, grossProfit: 52
        },
        // Prior 6 days for trend chart (showing a slight dip in Beverages & Instant Food)
        { id: 's_h6', date: fmtDateOffset(6), time: '20:00', paymentMode: 'Cash', source: 'Imported', items: [{ productId: 'p_milk', name: 'Daily summary', qty: 1, price: 2860, cost: 2440 }], total: 2860, grossProfit: 420 },
        { id: 's_h5', date: fmtDateOffset(5), time: '20:00', paymentMode: 'UPI', source: 'Imported', items: [{ productId: 'p_milk', name: 'Daily summary', qty: 1, price: 2740, cost: 2350 }], total: 2740, grossProfit: 390 },
        { id: 's_h4', date: fmtDateOffset(4), time: '20:00', paymentMode: 'Cash', source: 'Imported', items: [{ productId: 'p_milk', name: 'Daily summary', qty: 1, price: 2610, cost: 2245 }], total: 2610, grossProfit: 365 },
        { id: 's_h3', date: fmtDateOffset(3), time: '20:00', paymentMode: 'UPI', source: 'Imported', items: [{ productId: 'p_milk', name: 'Daily summary', qty: 1, price: 2420, cost: 2090 }], total: 2420, grossProfit: 330 },
        { id: 's_h2', date: fmtDateOffset(2), time: '20:00', paymentMode: 'Cash', source: 'Imported', items: [{ productId: 'p_milk', name: 'Daily summary', qty: 1, price: 2310, cost: 1998 }], total: 2310, grossProfit: 312 },
        { id: 's_h1', date: fmtDateOffset(1), time: '20:00', paymentMode: 'UPI', source: 'Imported', items: [{ productId: 'p_milk', name: 'Daily summary', qty: 1, price: 2190, cost: 1895 }], total: 2190, grossProfit: 295 }
      ],
      purchases: [
        {
          id: 'b_201', invoiceNo: 'AG-1190', supplier: 'Aggarwal Dairy & Foods', date: fmtDateOffset(2),
          source: 'Scanned Bill', entrySeconds: 28,
          items: [
            { name: 'Toned Milk 500ml', qty: 30, costPrice: 26, total: 780 },
            { name: 'White Bread 400g', qty: 20, costPrice: 32, total: 640 }
          ], total: 1420
        },
        {
          id: 'b_202', invoiceNo: 'MK-772', supplier: 'Mahavir Provisions', date: fmtDateOffset(4),
          source: 'Manual Entry', entrySeconds: 54,
          items: [
            { name: 'Aashirvaad Atta 5kg', qty: 10, costPrice: 225, total: 2250 },
            { name: 'Toor Dal 1kg', qty: 15, costPrice: 142, total: 2130 }
          ], total: 4380
        }
      ],
      adjustments: [
        { id: 'a_1', date: fmtDateOffset(1), productId: 'p_milk', productName: 'Toned Milk 500ml', type: 'Spoilage', delta: -2, reason: 'Two pouches leaked during unloading' },
        { id: 'a_2', date: fmtDateOffset(2), productId: 'p_maggi', productName: 'Maggi Noodles 70g', type: 'Physical Count', delta: -1, reason: 'Weekly shelf count reconciliation' }
      ],
      localOrders: [
        {
          id: 'ord_301', customerName: 'Sunita Verma', phone: '98XX-XX4120', address: 'Flat 2B, Block C',
          mode: 'Pickup', status: 'Pending', createdAt: isoHoursAgo(0.4), note: 'Will pick up around 6 PM',
          items: [
            { productId: 'p_milk', name: 'Toned Milk 500ml', qty: 2, price: 28 },
            { productId: 'p_bread', name: 'White Bread 400g', qty: 1, price: 40 },
            { productId: 'p_salt', name: 'Tata Salt 1kg', qty: 1, price: 28 }
          ], total: 124
        },
        {
          id: 'ord_302', customerName: 'Amit Gupta', phone: '98XX-XX8845', address: 'House 14, Lane 3',
          mode: 'Delivery', status: 'Pending', createdAt: isoHoursAgo(0.8), note: 'Please send Fortune oil & dal before dinner',
          items: [
            { productId: 'p_oil', name: 'Fortune Oil 1L', qty: 1, price: 155 },
            { productId: 'p_dal', name: 'Toor Dal 1kg', qty: 1, price: 165 },
            { productId: 'p_rice', name: 'Basmati Rice 1kg', qty: 2, price: 105 }
          ], total: 530
        }
      ],
      timingLogs: [
        { method: 'Scanned Bill', itemCount: 2, seconds: 28, date: fmtDateOffset(2) },
        { method: 'Manual Entry', itemCount: 2, seconds: 54, date: fmtDateOffset(4) }
      ]
    };
  }

  // Bilingual dictionary (English & Hindi)
  const I18N = {
    en: {
      appTag: 'AI business assistant',
      demoBadge: 'Sample Demo Data · Local Storage',
      navHome: 'Overview',
      navSales: 'Quick Sale',
      navBills: 'Bill Scanner',
      navStock: 'Stock',
      navOrders: 'Local Orders',
      navChat: 'Ask VyaparAI',
      navSettings: 'Settings',
      heroKicker: 'Daily Shop Cockpit',
      heroGreet: 'Namaste,',
      heroSub: 'Turn today’s purchases and sales into clear stock decisions. Every AI draft waits for your confirmation.',
      actSale: 'Record Sale',
      actScan: 'Scan Bill',
      actAsk: 'Ask VyaparAI',
      kpiSales: 'Today’s Sales',
      kpiProfit: 'Est. Gross Profit',
      kpiProfitNote: 'Excludes rent & expenses',
      kpiLow: 'Low / Out of Stock',
      kpiSlow: 'Slow-Moving Stock',
      kpiSlowNote: 'Verify physical count',
      wf1: 'Capture', wf1d: 'Scan bills or voice entry',
      wf2: 'Confirm', wf2d: 'Review qty & cost first',
      wf3: 'Update', wf3d: 'Sales, returns & counts',
      wf4: 'Advise', wf4d: 'Alerts & reorder Q&A',
      priorityTitle: 'Priority Stock Alerts',
      priorityDesc: 'Based on current stock vs. 7-day average daily sales',
      trendTitle: '7-Day Recorded Sales',
      trendDesc: 'Daily sales & estimated gross profit trend',
      pendingOrdersBanner: 'local order request(s) awaiting your confirmation.',
      reviewNow: 'Review Orders',
      voiceTitle: 'Voice Entry (Hindi / English)',
      voiceDesc: 'Always review the drafted items before adding them to the bill.',
      startVoice: 'Speak Sale',
      stopVoice: 'Stop Listening',
      draftTitle: 'Draft Bill Confirmation',
      confirmSale: 'Confirm & Save Sale',
      billUploadTitle: 'Upload or load supplier bill',
      loadSampleBill: 'Load Sample Wholesale Bill',
      runOcr: 'Scan Bill (Extract Draft)',
      confirmBillBtn: 'Confirm Purchase & Update Stock',
      chatPlaceholder: 'Ask in Hindi, Hinglish or English (e.g. "Kal kya stock mangwau?")',
      sendBtn: 'Ask',
      readOnlyBanner: 'Read-only access to shop records. VyaparAI cannot edit stock without your confirmation.'
    },
    hi: {
      appTag: 'एआई व्यापार सहायक',
      demoBadge: 'सैंपल डेमो डेटा · लोकल स्टोरेज',
      navHome: 'डैशबोर्ड',
      navSales: 'बिक्री दर्ज करें',
      navBills: 'बिल स्कैनर',
      navStock: 'स्टॉक',
      navOrders: 'लोकल ऑर्डर',
      navChat: 'व्यापार AI',
      navSettings: 'सेटिंग्स',
      heroKicker: 'दैनिक दुकान सहायक',
      heroGreet: 'नमस्ते,',
      heroSub: 'आज की खरीद और बिक्री को सही स्टॉक निर्णयों में बदलें। हर AI ड्राफ्ट सेव होने से पहले आपकी पुष्टि लेता है।',
      actSale: 'बिक्री लिखें',
      actScan: 'बिल स्कैन करें',
      actAsk: 'AI से पूछें',
      kpiSales: 'आज की बिक्री',
      kpiProfit: 'अनुमानित ग्रॉस प्रॉफिट',
      kpiProfitNote: 'किराया व अन्य खर्च अलग',
      kpiLow: 'कम / खत्म स्टॉक',
      kpiSlow: 'धीमा बिकने वाला स्टॉक',
      kpiSlowNote: 'दुकान में गिनती जाँचें',
      wf1: 'कैप्चर', wf1d: 'बिल स्कैन या बोलकर एंट्री',
      wf2: 'पुष्टि', wf2d: 'मात्रा व भाव पहले जाँचें',
      wf3: 'अपडेट', wf3d: 'बिक्री, रिटर्न और गिनती',
      wf4: 'सलाह', wf4d: 'अलर्ट और ऑर्डर सुझाव',
      priorityTitle: 'जरूरी स्टॉक अलर्ट',
      priorityDesc: 'मौजूदा स्टॉक और पिछले 7 दिन की औसत बिक्री के आधार पर',
      trendTitle: 'पिछले 7 दिन की बिक्री',
      trendDesc: 'दैनिक बिक्री और अनुमानित ग्रॉस प्रॉफिट',
      pendingOrdersBanner: 'लोकल ऑर्डर आपकी पुष्टि का इंतज़ार कर रहे हैं।',
      reviewNow: 'ऑर्डर देखें',
      voiceTitle: 'वॉइस एंट्री (हिंदी / अंग्रेज़ी)',
      voiceDesc: 'बिल में जोड़ने से पहले ड्राफ्ट आइटम की पुष्टि करें।',
      startVoice: 'बोलकर लिखें',
      stopVoice: 'सुनना रोकें',
      draftTitle: 'बिक्री ड्राफ्ट जाँचें',
      confirmSale: 'पुष्टि करें और सेव करें',
      billUploadTitle: 'सप्लायर बिल अपलोड करें या सैंपल देखें',
      loadSampleBill: 'सैंपल होलसेल बिल खोलें',
      runOcr: 'बिल स्कैन करें (ड्राफ्ट बनाएँ)',
      confirmBillBtn: 'पुष्टि करें और स्टॉक बढ़ाएँ',
      chatPlaceholder: 'हिंदी, हिंग्लिश या अंग्रेज़ी में पूछें (जैसे "कल क्या स्टॉक मँगवाऊँ?")',
      sendBtn: 'पूछें',
      readOnlyBanner: 'सिर्फ पढ़ने की अनुमति। आपकी पुष्टि के बिना VyaparAI स्टॉक नहीं बदल सकता।'
    }
  };

  // Sample bill preset matching generated sample_bill.jpg & Slide 7 verbatim
  const SAMPLE_BILL = {
    supplier: 'Shree Ganesh Wholesale Distributors',
    invoiceNo: 'SG-4821',
    date: fmtDateOffset(0),
    items: [
      { rawName: 'Toned Milk 500ml', matchedId: 'p_milk', qty: 50, costPrice: 26, uncertain: false, note: 'Matched existing SKU' },
      { rawName: 'White Bread 400g', matchedId: 'p_bread', qty: 30, costPrice: 32, uncertain: false, note: 'Matched existing SKU' },
      { rawName: 'Maggi Noodles 70g', matchedId: 'p_maggi', qty: 100, costPrice: 12, uncertain: false, note: 'Matched existing SKU' },
      { rawName: 'Tata Salt 1kg', matchedId: 'p_salt', qty: 25, costPrice: 22, uncertain: true, note: 'Rate rose from ₹20 to ₹22 — please verify' },
      { rawName: 'Fortune Oil 1L', matchedId: 'p_oil', qty: 12, costPrice: 138, uncertain: false, note: 'Matched existing SKU' }
    ]
  };

  // Parse spoken Hindi / Hinglish / English sale entry into editable draft
  function parseVoiceEntry(text, products) {
    if (!text || !text.trim()) return [];
    const wordNums = {
      'ek': 1, 'one': 1, 'a': 1, 'एक': 1,
      'do': 2, 'two': 2, 'दो': 2,
      'teen': 3, 'tin': 3, 'three': 3, 'तीन': 3,
      'char': 4, 'chaar': 4, 'four': 4, 'चार': 4,
      'paanch': 5, 'panch': 5, 'five': 5, 'पाँच': 5, 'पांच': 5,
      'chhe': 6, 'che': 6, 'six': 6, 'छह': 6,
      'saat': 7, 'seven': 7, 'सात': 7,
      'aath': 8, 'eight': 8, 'आठ': 8,
      'nau': 9, 'nine': 9, 'नौ': 9,
      'das': 10, 'ten': 10, 'दस': 10
    };
    const aliases = [
      { id: 'p_milk', keys: ['milk', 'doodh', 'dudh', 'दूध'] },
      { id: 'p_bread', keys: ['bread', 'ब्रेड'] },
      { id: 'p_maggi', keys: ['maggi', 'maggie', 'noodle', 'मैगी'] },
      { id: 'p_salt', keys: ['salt', 'namak', 'tata salt', 'नमक'] },
      { id: 'p_oil', keys: ['oil', 'tel', 'fortune', 'तेल'] },
      { id: 'p_atta', keys: ['atta', 'flour', 'aashirvaad', 'आटा'] },
      { id: 'p_parleg', keys: ['parle', 'parle-g', 'biscuit', 'पार्ले'] },
      { id: 'p_tea', keys: ['tea', 'chai', 'red label', 'चाय'] },
      { id: 'p_rice', keys: ['rice', 'chawal', 'basmati', 'चावल'] },
      { id: 'p_dal', keys: ['dal', 'toor', 'arhar', 'दाल'] },
      { id: 'p_coke', keys: ['coke', 'coca', 'cold drink', 'कोक', 'कोला'] },
      { id: 'p_surf', keys: ['surf', 'detergent', 'सर्फ'] },
      { id: 'p_haldi', keys: ['haldi', 'turmeric', 'हल्दी'] },
      { id: 'p_dettol', keys: ['dettol', 'soap', 'sabun', 'डेटॉल'] },
      { id: 'p_harpic', keys: ['harpic', 'हार्पिक'] },
      { id: 'p_jam', keys: ['jam', 'kissan', 'जैम'] }
    ];

    const normalized = text.toLowerCase();
    const parts = normalized.split(/,| aur | and | और |\+|;/i).map(s => s.trim()).filter(Boolean);
    const results = [];

    for (const part of parts) {
      let matchedProduct = null;
      for (const al of aliases) {
        if (al.keys.some(k => part.includes(k))) {
          matchedProduct = products.find(p => p.id === al.id);
          if (matchedProduct) break;
        }
      }
      if (!matchedProduct) {
        matchedProduct = products.find(p =>
          part.includes(p.name.toLowerCase().split(' ')[0])
        );
      }
      if (!matchedProduct) continue;

      let qty = 1;
      const numMatch = part.match(/\b(\d+)\b/);
      if (numMatch) {
        qty = Math.max(1, parseInt(numMatch[1], 10));
      } else {
        const tokens = part.split(/\s+/);
        for (const t of tokens) {
          if (wordNums[t]) { qty = wordNums[t]; break; }
        }
      }
      results.push({
        productId: matchedProduct.id,
        name: matchedProduct.name,
        qty,
        price: matchedProduct.sellPrice,
        cost: matchedProduct.costPrice,
        uncertain: part.includes('?') || (!numMatch && !part.split(/\s+/).some(t => wordNums[t]))
      });
    }
    return results;
  }

  // Pure Read-Only Decision Helpers
  function computeReorderInfo(p) {
    const expectedNext = Math.max(0, Math.round(p.avgDailySales));
    const neededTomorrow = Math.max(0, expectedNext - p.stock);
    const cycleTarget = Math.ceil(p.avgDailySales * Math.max(1, p.leadTimeDays));
    const suggestedQty = Math.max(neededTomorrow, Math.max(0, cycleTarget - p.stock));
    const isOut = p.stock <= 0;
    const isLow = p.stock > 0 && p.stock <= p.minStock;
    const isSlow = p.daysSinceLastSale >= 14 && p.stock > 0;
    const capitalTied = Math.round(p.stock * p.costPrice);
    const marginPct = p.sellPrice > 0 ? Math.round(((p.sellPrice - p.costPrice) / p.sellPrice) * 100) : 0;
    return { expectedNext, neededTomorrow, suggestedQty, isOut, isLow, isSlow, capitalTied, marginPct };
  }

  function computeTodayStats(state) {
    const todayStr = new Date().toISOString().slice(0, 10);
    const todaySales = state.sales.filter(s => s.date === todayStr);
    const revenue = todaySales.reduce((acc, s) => acc + s.total, 0);
    const grossProfit = todaySales.reduce((acc, s) => acc + s.grossProfit, 0);
    const cogs = revenue - grossProfit;
    const lowProducts = state.products.filter(p => p.stock <= p.minStock);
    const outProducts = state.products.filter(p => p.stock <= 0);
    const slowProducts = state.products.filter(p => p.daysSinceLastSale >= 14 && p.stock > 0);
    const slowCapital = slowProducts.reduce((acc, p) => acc + Math.round(p.stock * p.costPrice), 0);
    const pendingOrders = state.localOrders.filter(o => o.status === 'Pending');
    return {
      todayStr, todaySales, txCount: todaySales.length,
      revenue, grossProfit, cogs,
      lowProducts, outProducts, slowProducts, slowCapital, pendingOrders
    };
  }

  function planBudgetPurchase(products, budget) {
    const candidates = products
      .map(p => {
        const info = computeReorderInfo(p);
        const daysCover = p.avgDailySales > 0 ? p.stock / p.avgDailySales : 99;
        const urgency = p.stock <= 0 ? 1000 : (p.minStock > p.stock ? 200 / Math.max(0.2, daysCover) : 10 / Math.max(0.5, daysCover));
        const targetQty = Math.max(info.suggestedQty, p.stock <= p.minStock ? Math.ceil(p.avgDailySales * 1.5) : 0);
        return { p, info, daysCover, urgency, targetQty };
      })
      .filter(c => c.targetQty > 0 && c.p.costPrice > 0)
      .sort((a, b) => b.urgency - a.urgency);

    let remaining = budget;
    const picks = [];
    for (const c of candidates) {
      if (remaining < c.p.costPrice) continue;
      const maxAfford = Math.floor(remaining / c.p.costPrice);
      const qty = Math.min(c.targetQty, maxAfford);
      if (qty > 0) {
        const cost = qty * c.p.costPrice;
        picks.push({
          id: c.p.id,
          name: c.p.name,
          qty,
          unitCost: c.p.costPrice,
          cost,
          currentStock: c.p.stock,
          avgDaily: c.p.avgDailySales
        });
        remaining -= cost;
      }
    }
    return { picks, totalSpent: budget - remaining, remaining };
  }

  // Deterministic Chatbot reading live store records (PPT Slides 8, 9, 11)
  function answerQuery(query, state, lang) {
    const q = (query || '').toLowerCase().trim();
    const stats = computeTodayStats(state);
    const isHi = lang === 'hi' || /\b(kal|kya|kitna|kahan|phasa|mangwau|mein|kyun|gir|raha|batao|bache|paisa|aaj)\b/i.test(q);

    // 1. Budget query e.g. "₹5,000 mein kya mangwau?" or "order with 3000"
    const budgetMatch = q.match(/₹?\s*([\d,]{3,6})\s*(?:mein|me|rs|rupees|inr|budget|with|for)?/);
    if (budgetMatch && /(mangw|order|buy|kharid|budget|mein|spend)/i.test(q)) {
      const budget = parseInt(budgetMatch[1].replace(/,/g, ''), 10);
      if (budget >= 100) {
        const plan = planBudgetPurchase(state.products, budget);
        const totalTxt = `₹${plan.totalSpent.toLocaleString('en-IN')}`;
        const remTxt = `₹${plan.remaining.toLocaleString('en-IN')}`;
        return {
          text: isHi
            ? `₹${budget.toLocaleString('en-IN')} ke budget mein zaroorat aur stock cover ke hisaab se yeh priority items pehle mangwana sahi rahega (kul ${totalTxt}, baki ${remTxt}):`
            : `Within ₹${budget.toLocaleString('en-IN')}, here is a priority reorder plan ranked by stock urgency and daily demand (total ${totalTxt}, remaining ${remTxt}):`,
          table: {
            headers: ['Item', 'Stock', 'Order Qty', 'Est. Cost'],
            rows: plan.picks.map(x => [x.name, `${x.currentStock}`, `${x.qty}`, `₹${Math.round(x.cost).toLocaleString('en-IN')}`])
          },
          meta: isHi
            ? 'Note: Recorded cost prices ke aadhar par estimate hai. Supplier rates, expiry aur delivery minimum check kar lein.'
            : 'Estimate uses last recorded purchase costs. Verify supplier prices, expiry dates, and minimum order quantities before buying.',
          action: { label: isHi ? 'Stock tab kholein' : 'Open Stock view', view: 'stock' }
        };
      }
    }

    // 2. Slow-moving capital ("Mera paisa kahan phasa hai?")
    if (/(phasa|slow|dead|stuck|unsold|nahi bik|paisa|capital|blocked)/i.test(q)) {
      const rows = stats.slowProducts
        .map(p => ({ p, cap: Math.round(p.stock * p.costPrice) }))
        .sort((a, b) => b.cap - a.cap);
      return {
        text: isHi
          ? `Aapke recorded stock ke hisaab se ${rows.length} slow-moving items mein lagbhag ₹${stats.slowCapital.toLocaleString('en-IN')} phasa hua hai (pichhle 14+ din se koi sales entry nahi hui):`
          : `Based on recorded inventory, ${rows.length} slow-moving items hold roughly ₹${stats.slowCapital.toLocaleString('en-IN')} at purchase cost (no recorded sale in 14+ days):`,
        table: {
          headers: ['Item', 'Stock', 'Idle Days', 'Cost Value'],
          rows: rows.map(r => [r.p.name, `${r.p.stock}`, `${r.p.daysSinceLastSale}d`, `₹${r.cap.toLocaleString('en-IN')}`])
        },
        meta: isHi
          ? 'Kripya shelf par actual count zaroor verify karein—ho sakta hai kuch items bina record ke bik gaye hon.'
          : 'Please verify physical shelf counts before discounting or clearing stock—some units may have been sold without being recorded.',
        action: { label: isHi ? 'Slow-moving items dekhein' : 'Filter slow-moving stock', view: 'stock', filter: 'slow' }
      };
    }

    // 3. Today's Gross Profit ("Aaj gross profit kitna hai?")
    if (/(profit|munafa|kamai|margin|earning|aaj.*kitna|today.*profit)/i.test(q)) {
      const pct = stats.revenue > 0 ? Math.round((stats.grossProfit / stats.revenue) * 100) : 0;
      return {
        text: isHi
          ? `Aaj ab tak ${stats.txCount} sales bills record hue hain. Kul bikri ₹${stats.revenue.toLocaleString('en-IN')} hai aur recorded item cost ₹${stats.cogs.toLocaleString('en-IN')} hai. Is hisaab se estimated gross profit ₹${stats.grossProfit.toLocaleString('en-IN')} (~${pct}%) hai.`
          : `Today has ${stats.txCount} recorded sale(s) totaling ₹${stats.revenue.toLocaleString('en-IN')}. With recorded item cost of ₹${stats.cogs.toLocaleString('en-IN')}, estimated gross profit is ₹${stats.grossProfit.toLocaleString('en-IN')} (~${pct}%).`,
        meta: isHi
          ? 'Zaroori note: Yeh sirf gross profit hai. Dukaan ka kiraya, bijli bill, staff salary aur transport kharch isme shamil nahi hain.'
          : 'Important: This is gross profit only. Rent, electricity, wages, spoilage, and other operating expenses are excluded.',
        action: { label: isHi ? 'Aaj ki sales dekhein' : 'View sales ledger', view: 'sales' }
      };
    }

    // 4. Sales trend ("Sales kyun gir rahi hain?")
    if (/(kyun|gir|drop|down|trend|kam ho|declin|why.*sales)/i.test(q)) {
      const recent3 = state.sales.filter(s => s.id.startsWith('s_h')).slice(-3);
      const prev3 = state.sales.filter(s => s.id.startsWith('s_h')).slice(0, 3);
      const avgRecent = recent3.length ? Math.round(recent3.reduce((a, s) => a + s.total, 0) / recent3.length) : 0;
      const avgPrev = prev3.length ? Math.round(prev3.reduce((a, s) => a + s.total, 0) / prev3.length) : 0;
      const pctChange = avgPrev > 0 ? Math.round(((avgRecent - avgPrev) / avgPrev) * 100) : 0;

      const droppingCats = state.products
        .filter(p => p.lastWeekDailyAvg > 0 && p.avgDailySales < p.lastWeekDailyAvg)
        .map(p => ({
          name: p.name,
          cat: p.category,
          drop: Math.round(((p.avgDailySales - p.lastWeekDailyAvg) / p.lastWeekDailyAvg) * 100)
        }))
        .sort((a, b) => a.drop - b.drop)
        .slice(0, 4);

      return {
        text: isHi
          ? `Recorded history ke hisaab se pichhle 3 din ki average sales ₹${avgRecent.toLocaleString('en-IN')} rahi, jo pehle ke 3 din (₹${avgPrev.toLocaleString('en-IN')}) se ${pctChange}% kam hai. Sabse zyada girawat in items mein dikhi:`
          : `Recent 3-day average recorded sales are ₹${avgRecent.toLocaleString('en-IN')}, which is ${pctChange}% vs. the previous 3 days (₹${avgPrev.toLocaleString('en-IN')}). Largest unit velocity dips:`,
        table: {
          headers: ['Item', 'Category', 'Vs. Last Week'],
          rows: droppingCats.map(d => [d.name, d.cat, `${d.drop}%`])
        },
        meta: isHi
          ? 'Sirf sales data se asli wajah (jaise mausam, stockout, ya local competition) prove nahi hoti. Kya aas-paas koi festival, road work, ya quick-commerce offer chal raha hai?'
          : 'Sales data alone cannot prove the cause (weather, stockouts, festivals, or quick-commerce discounts). Have you noticed any local changes or stock gaps?',
        action: { label: isHi ? 'Sales overview dekhein' : 'View trend chart', view: 'home' }
      };
    }

    // 5. Tomorrow's reorder ("Kal kya stock mangwau?") — Exact Slide 8 calculation!
    if (/(kal|tomorrow|mangw|reorder|restock|kya mang|order kya|low stock)/i.test(q)) {
      const milk = state.products.find(p => p.id === 'p_milk');
      const mInfo = milk ? computeReorderInfo(milk) : null;
      const urgent = state.products
        .map(p => ({ p, info: computeReorderInfo(p) }))
        .filter(x => x.info.isOut || x.info.isLow || x.info.neededTomorrow > 0)
        .sort((a, b) => (b.info.isOut - a.info.isOut) || (b.info.neededTomorrow - a.info.neededTomorrow))
        .slice(0, 6);

      const leadSentence = milk && mInfo
        ? (isHi
          ? `Milk ke ${milk.stock} packets bache hain. Pichhle 7 din ki average sales ${milk.avgDailySales}/day hain. Agar kal bhi ${mInfo.expectedNext} bike aur delivery time par aaye, toh ${mInfo.neededTomorrow} aur packets chahiye honge.\n\nBaaki zaroori items bhi yahan dekhein:`
          : `Milk has ${milk.stock} packets on hand with a 7-day average of ${milk.avgDailySales}/day. If tomorrow sells ${mInfo.expectedNext} and delivery arrives on time, you need ${mInfo.neededTomorrow} more packets.\n\nOther priority items to review:`)
        : (isHi ? 'Aapke recorded stock ke hisaab se kal ke liye yeh items reorder karne chahiye:' : 'Here are the priority items suggested for reorder based on recorded stock:');

      return {
        text: leadSentence,
        table: {
          headers: ['Item', 'On Hand', 'Avg/Day', 'Need Tomorrow'],
          rows: urgent.map(u => [u.p.name, `${u.p.stock}`, `${u.p.avgDailySales}`, `${Math.max(u.info.neededTomorrow, u.info.suggestedQty)}`])
        },
        meta: isHi
          ? 'Calculation: Expected demand − on-hand stock. Isme safety stock, expiry aur pending deliveries alag hain. Order se pehle budget aur delivery time check karein.'
          : 'Calculation: Expected demand − on-hand stock. Excludes safety stock, expiry, and incoming orders. Check delivery time and budget before ordering.',
        action: { label: isHi ? 'Stock screen par jaayein' : 'Open Stock view', view: 'stock', filter: 'low' }
      };
    }

    // 6. Specific product lookup
    const hitProduct = state.products.find(p =>
      q.includes(p.name.toLowerCase().split(' ')[0]) ||
      (p.nameHi && q.includes(p.nameHi.split(' ')[0]))
    );
    if (hitProduct) {
      const info = computeReorderInfo(hitProduct);
      return {
        text: isHi
          ? `${hitProduct.name} (${hitProduct.nameHi}): Abhi ${hitProduct.stock} ${hitProduct.unit} stock mein hain. Kharid bhav ₹${hitProduct.costPrice}, bikri ₹${hitProduct.sellPrice} (${info.marginPct}% gross margin). 7-din average bikri ${hitProduct.avgDailySales}/day hai. Kal ke liye lagbhag ${info.neededTomorrow} units ki zaroorat pad sakti hai.`
          : `${hitProduct.name}: ${hitProduct.stock} ${hitProduct.unit}(s) on hand. Cost ₹${hitProduct.costPrice}, selling ₹${hitProduct.sellPrice} (${info.marginPct}% gross margin). 7-day avg sales: ${hitProduct.avgDailySales}/day. Estimated extra needed for tomorrow: ${info.neededTomorrow} unit(s).`,
        meta: isHi
          ? `Last updated: ${new Date(hitProduct.updatedAt).toLocaleString('en-IN')}`
          : `Last updated: ${new Date(hitProduct.updatedAt).toLocaleString('en-IN')}`,
        action: { label: isHi ? 'Stock update karein' : 'Adjust or count stock', view: 'stock' }
      };
    }

    // Default helpful response
    return {
      text: isHi
        ? 'Main aapke store records ke aadhar par in sawalon ka jawab de sakta hoon:\n• "Kal kya stock mangwau?"\n• "Mera paisa kahan phasa hai?"\n• "Aaj gross profit kitna hai?"\n• "₹5,000 mein kya mangwau?"\n• "Sales kyun gir rahi hain?"'
        : 'I can answer using your store’s live records. Try asking:\n• "Kal kya stock mangwau?" (Tomorrow’s reorder)\n• "Mera paisa kahan phasa hai?" (Slow-moving stock)\n• "Aaj gross profit kitna hai?" (Gross profit)\n• "₹5,000 mein kya mangwau?" (Budget planner)\n• "Sales kyun gir rahi hain?" (Sales trends)',
      meta: isHi
        ? 'Agar koi data missing ho, toh main aapse puchh kar hi sahi calculation dunga.'
        : 'Read-only access to shop records. If data is missing or unverified, I will ask you to confirm.'
    };
  }

  return {
    createSeedState,
    I18N,
    SAMPLE_BILL,
    parseVoiceEntry,
    computeReorderInfo,
    computeTodayStats,
    planBudgetPurchase,
    answerQuery
  };
})();
