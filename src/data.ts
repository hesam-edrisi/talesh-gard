export type Lang = 'fa' | 'en'
export type Category = 'nature' | 'history' | 'culture' | 'stay'
export type Place = {
  id: string; category: Category; name: Record<Lang, string>;
  description: Record<Lang, string>; image: string; map: string; credit: string; website?: string
}
export const assetPath = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}${path}`
export const places: Place[] = [
  { id: 'subatan', category: 'nature', name: { fa: 'ییلاقات سوباتان', en: 'Subatan Highlands' },
    description: { fa: 'روستایی کوهستانی با دشت‌های سبز، خانه‌های محلی و چشم‌اندازهای مه‌آلود در غرب تالش.', en: 'A mountain village of green pastures, traditional homes and misty views west of Talesh.' },
    image: assetPath('/images/hill13.jpg'), map: 'Subatan Talesh Gilan Iran', credit: 'Moh.m (13).jpg' },
  { id: 'gisoom', category: 'nature', name: { fa: 'جنگل و ساحل گیسوم', en: 'Gisoom Forest & Coast' },
    description: { fa: 'مسیر جنگلی گیسوم از میان درختان هیرکانی به ساحل دریای خزر می‌رسد.', en: 'A forest road through Hyrcanian trees leads to the Caspian coast.' },
    image: assetPath('/images/gisoom-green.jpg'), map: 'Gisoom Forest Park Gilan Iran', credit: 'ForestParkGysum.JPG' },
  { id: 'castle', category: 'history', name: { fa: 'قلعه لیسار', en: 'Lisar Castle' },
    description: { fa: 'قلعه‌ای تاریخی در ارتفاعات لیسار که بخشی از میراث معماری منطقه تالش است.', en: 'A historic fortress in the hills of Lisar, part of the region’s architectural heritage.' },
    image: assetPath('/images/lisar-castle-real.jpg'), map: 'Lisar Castle Gilan Iran', credit: 'Salasaal Castle.jpg' },
  { id: 'bath', category: 'history', name: { fa: 'حمام مریان', en: 'Marian Bath House' },
    description: { fa: 'حمام تاریخی روستای مریان، نمونه‌ای از معماری سنتی منطقه در کنار مسیر ییلاقات تالش.', en: 'The historic bath house in Marian village showcases traditional regional architecture.' },
    image: assetPath('/images/marian-bath-real.jpg'), map: 'Marian historic bath house Talesh Iran', credit: 'Marian Bath House.jpg' },
  { id: 'village', category: 'culture', name: { fa: 'زندگی و فرهنگ تالشی', en: 'Taleshi Village Life' },
    description: { fa: 'از زبان و موسیقی تالشی تا بافته‌های پشمی و سبدبافی، هنر محلی پیوندی زنده با زندگی مردم دارد.', en: 'Taleshi language, music, wool weaving and basketry connect local art with everyday life.' },
    image: assetPath('/images/hill11.jpg'), map: 'Subatan Talesh village Gilan Iran', credit: 'Moh.m (11).jpg' },
  { id: 'stay', category: 'stay', name: { fa: 'اقامت در ییلاقات تالش', en: 'Highland Stays' },
    description: { fa: 'برای یافتن اقامتگاه‌های بوم‌گردی و خانه‌های محلی در نزدیکی سوباتان، نقشه را ببینید و پیش از سفر هماهنگ کنید.', en: 'Explore local guesthouses near Subatan on the map and confirm availability before travelling.' },
    image: assetPath('/images/subatan2.jpg'), map: 'Ecolodge guesthouse Subatan Talesh Iran', credit: '000سوباتان2.jpg' },
  { id: 'camp', category: 'stay', name: { fa: 'تالش کمپ سوباتان', en: 'Talesh Camp Subatan' },
    description: { fa: 'اقامتگاه معرفی‌شده در سوباتان. برای بررسی ظرفیت و شرایط رزرو با میزبان هماهنگ کنید.', en: 'A guesthouse listed in Subatan. Contact the host to confirm availability and booking terms.' },
    image: assetPath('/images/hill11.jpg'), map: 'Talesh Camp Subatan Gilan Iran', credit: 'Moh.m (11).jpg', website: 'https://www.irantripix.com/fa/listings/taleshcamp/421' },
  { id: 'blue-house', category: 'stay', name: { fa: 'اقامتگاه خانه آبی', en: 'Blue House Accommodation' },
    description: { fa: 'برای آشنایی با اقامتگاه خانه آبی، امکانات و هماهنگی رزرو به صفحه اینستاگرام مراجعه کنید.', en: 'Visit the Blue House Instagram page to learn about the accommodation and enquire about reservations.' },
    image: assetPath('/images/talesh.jpg'), map: 'خانه آبی تالش گیلان', credit: 'Gilan - Talesh - panoramio.jpg', website: 'https://www.instagram.com/talesh.garden/' }
]
export const labels = {
  fa: { brand: 'تالش‌گرد', tagline: 'راهنمای سفر به تالش', home: 'خانه', explore: 'جاذبه‌ها', history: 'تاریخ و میراث', culture: 'فرهنگ و هنر', stay: 'اقامتگاه‌ها', invest: 'سرمایه‌گذاری', contact: 'تماس با ما', nature: 'طبیعت و ییلاقات', all: 'همه', heroTag: 'شگفتی‌های شمال ایران', heroTitle: 'تالش، از جنگل تا آسمان', heroText: 'در آغوش جنگل‌های هیرکانی و کوه‌های مه‌آلود، تالش را با تاریخ، فرهنگ و طبیعتی تماشایی کشف کنید.', discover: 'کشف جاذبه‌ها', route: 'نمایش روی نقشه', sectionTag: 'راهنمای گردشگری', sectionTitle: 'جاذبه‌های دیدنی تالش', sectionText: 'از ییلاقات سرسبز تا یادگارهای تاریخی، مقصد بعدی خود را پیدا کنید.', details: 'جزئیات و مسیر', close: 'بستن', qr: 'برای باز کردن مسیر، کد را اسکن کنید', historyTitle: 'تاریخ و زندگی در تالش', historyText: 'تالش در غرب گیلان، میان دریای خزر و کوه‌های تالش قرار دارد. روستاهای کوهستانی، بناهای تاریخی و زبان تالشی بخشی از هویت فرهنگی این منطقه‌اند. قلعه لیسار و حمام مریان از دیدنی‌های تاریخی پیرامون شهر هستند.', investTitle: 'فرصت‌های سرمایه‌گذاری', investText: 'گردشگری مسئولانه، اقامتگاه‌های بومی و صنایع دستی از زمینه‌های قابل بررسی در تالش هستند. برای گفت‌وگو درباره همکاری با ما تماس بگیرید.', call: 'تماس تلفنی', follow: 'اینستاگرام', weather: 'آب‌وهوای تالش', weatherError: 'مشاهده وضعیت هوا', credits: 'منابع تصاویر', menu: 'فهرست', theme: 'تغییر پوسته', language: 'تغییر زبان', map: 'مسیر در گوگل مپ', location: 'تالش، استان گیلان', slides: 'انتخاب چشم‌انداز' },
  en: { brand: 'Talesh Gard', tagline: 'Talesh travel guide', home: 'Home', explore: 'Explore', history: 'Heritage', culture: 'Culture', stay: 'Stays', invest: 'Invest', contact: 'Contact us', nature: 'Nature & highlands', all: 'All', heroTag: 'Discover northern Iran', heroTitle: 'Talesh, from forest to sky', heroText: 'Discover the misty mountains, ancient forests and living culture of Talesh on the Caspian coast.', discover: 'Explore attractions', route: 'View on map', sectionTag: 'Travel guide', sectionTitle: 'Explore Talesh', sectionText: 'Find your next destination, from green highlands to historic landmarks.', details: 'Details & directions', close: 'Close', qr: 'Scan to open directions', historyTitle: 'History and life in Talesh', historyText: 'Talesh lies in western Gilan between the Caspian Sea and the Talesh mountains. Mountain villages, historic buildings and the Taleshi language form part of its cultural identity. Lisar Castle and Marian Bath House are historic sights in the area.', investTitle: 'Investment opportunities', investText: 'Responsible tourism, local guesthouses and handicrafts are areas worth exploring. Contact us to discuss collaboration.', call: 'Call us', follow: 'Instagram', weather: 'Talesh weather', weatherError: 'Check weather', credits: 'Image credits', menu: 'Menu', theme: 'Toggle theme', language: 'Change language', map: 'Google Maps directions', location: 'Talesh, Gilan Province', slides: 'Select landscape' }
}
