export const ROOMS_DATA = [
  {
    id: 1,
    slug: 'superior',
    category: 'superior',
    badge: 'Superior',
    name: 'Phòng Superior',
    price: '570.000₫',
    priceNumber: 570000,
    area: 60,
    adults: 4,
    children: 1,
    bed: '2 Giường đơn',
    view: 'Nhìn ra vườn',
    desc: 'All our Room have big windows to help you take a broad view of the city and nature. Phòng Superior tại Areca Resort được thiết kế thanh lịch với tông màu ấm áp và chất liệu gỗ tự nhiên cao cấp.',
    images: [
      '/images/room_superior.jpg',
      '/images/room_interior_view.jpg',
      '/images/room_living_lounge.jpg',
      '/images/room_luxury.jpg',
      '/images/room_suite.jpg'
    ],
    amenities: [
      { id: 'breakfast', label: 'Bữa sáng miễn phí', icon: 'coffee' },
      { id: 'water', label: 'Nước suối miễn phí', icon: 'water' },
      { id: 'balcony', label: 'Ban công thoáng đãng', icon: 'door' },
      { id: 'dryer', label: 'Máy sấy tóc', icon: 'wind' },
      { id: 'tv', label: 'Tivi thông minh 55"', icon: 'tv' },
      { id: 'ac', label: 'Điều hòa 2 chiều', icon: 'snowflake' },
      { id: 'safe', label: 'Két sắt an toàn', icon: 'lock' },
      { id: 'bathrobe', label: 'Áo choàng tắm', icon: 'shirt' },
      { id: 'wifi', label: 'Wifi tốc độ cao', icon: 'wifi' },
      { id: 'coffeemaker', label: 'Máy pha cà phê/trà', icon: 'cup' },
      { id: 'bathtub', label: 'Bồn tắm nằm', icon: 'bath' },
      { id: 'toiletries', label: 'Đồ dùng vệ sinh cao cấp', icon: 'sparkles' }
    ],
    policies: [
      'Nhận phòng từ 14:00 - Trả phòng trước 12:00 trưa.',
      'Miễn phí hủy phòng trước 48 giờ so với thời điểm nhận phòng.',
      'Vui lòng mang theo CMND/CCCD hoặc Hộ chiếu gốc khi làm thủ tục nhận phòng.',
      'Không hút thuốc trong phòng; khu vực hút thuốc riêng biệt được bố trí tại khuôn viên.',
      'Trẻ em dưới 6 tuổi được miễn phí ngủ chung giường với bố mẹ.'
    ],
    rates: [
      { day: 'Ngày thường (Thứ 2 - Thứ 5)', price: '570.000₫ / đêm' },
      { day: 'Cuối tuần (Thứ 6 - Chủ Nhật)', price: '690.000₫ / đêm' },
      { day: 'Dịp Lễ & Tết Nguyên Đán', price: '850.000₫ / đêm' }
    ]
  },
  {
    id: 2,
    slug: 'standard',
    category: 'standard',
    badge: 'Standard',
    name: 'Phòng Standard',
    price: '650.000₫',
    priceNumber: 650000,
    area: 40,
    adults: 2,
    children: 1,
    bed: '1 Giường đôi lớn',
    view: 'Nhìn ra hoa viên nội khu',
    desc: 'All our Room have big windows to help you take a broad view of the city and nature. Không gian tiêu chuẩn đầy đủ tiện ích hiện đại cùng giường nệm êm ái cho kỳ nghỉ thư thái.',
    images: [
      '/images/room_living_lounge.jpg',
      '/images/room_superior.jpg',
      '/images/room_interior_view.jpg',
      '/images/room_luxury.jpg',
      '/images/room_suite.jpg'
    ],
    amenities: [
      { id: 'breakfast', label: 'Bữa sáng tiêu chuẩn', icon: 'coffee' },
      { id: 'water', label: 'Nước suối miễn phí', icon: 'water' },
      { id: 'balcony', label: 'Cửa sổ lớn nhìn ra vườn', icon: 'door' },
      { id: 'dryer', label: 'Máy sấy tóc', icon: 'wind' },
      { id: 'tv', label: 'Tivi truyền hình cáp HD', icon: 'tv' },
      { id: 'ac', label: 'Điều hòa 2 chiều', icon: 'snowflake' },
      { id: 'safe', label: 'Két sắt', icon: 'lock' },
      { id: 'bathrobe', label: 'Khăn tắm cao cấp', icon: 'shirt' },
      { id: 'wifi', label: 'Wifi miễn phí', icon: 'wifi' },
      { id: 'coffeemaker', label: 'Ấm đun nước siêu tốc', icon: 'cup' },
      { id: 'bathtub', label: 'Phòng tắm đứng vòi sen', icon: 'bath' },
      { id: 'toiletries', label: 'Đồ dùng vệ sinh cá nhân', icon: 'sparkles' }
    ],
    policies: [
      'Nhận phòng từ 14:00 - Trả phòng trước 12:00.',
      'Miễn phí hủy phòng trước 24 giờ.'
    ],
    rates: [
      { day: 'Ngày thường (Thứ 2 - Thứ 5)', price: '650.000₫ / đêm' },
      { day: 'Cuối tuần (Thứ 6 - Chủ Nhật)', price: '750.000₫ / đêm' },
      { day: 'Dịp Lễ & Tết', price: '880.000₫ / đêm' }
    ]
  },
  {
    id: 3,
    slug: 'president-suite',
    category: 'suite',
    badge: 'Suite',
    name: 'Phòng President Suite',
    price: '590.000₫',
    priceNumber: 590000,
    area: 50,
    adults: 3,
    children: 1,
    bed: '1 Giường King + 1 Giường đơn',
    view: 'Toàn cảnh vịnh & núi non',
    desc: 'All our Room have big windows to help you take a broad view of the city and nature. Phòng President Suite sở hữu không gian nghỉ dưỡng đỉnh cao với tiện nghi hoàng gia.',
    images: [
      '/images/room_suite.jpg',
      '/images/room_interior_view.jpg',
      '/images/room_living_lounge.jpg',
      '/images/room_luxury.jpg',
      '/images/room_superior.jpg'
    ],
    amenities: [
      { id: 'breakfast', label: 'Bữa sáng phục vụ tại phòng', icon: 'coffee' },
      { id: 'water', label: 'Rượu vang & trái cây chào đón', icon: 'water' },
      { id: 'balcony', label: 'Ban công ngắm cảnh núi rừng', icon: 'door' },
      { id: 'dryer', label: 'Máy sấy Dyson cao cấp', icon: 'wind' },
      { id: 'tv', label: 'Smart TV màn hình cong 65"', icon: 'tv' },
      { id: 'ac', label: 'Điều hòa thông minh lọc không khí', icon: 'snowflake' },
      { id: 'safe', label: 'Két sắt điện tử cỡ lớn', icon: 'lock' },
      { id: 'bathrobe', label: 'Áo choàng tắm lụa cao cấp', icon: 'shirt' },
      { id: 'wifi', label: 'Wifi chuyên dụng tốc độ 1Gbps', icon: 'wifi' },
      { id: 'coffeemaker', label: 'Máy pha cà phê Nespresso', icon: 'cup' },
      { id: 'bathtub', label: 'Bồn tắm sục Jacuzzi đôi', icon: 'bath' },
      { id: 'toiletries', label: 'Bộ mỹ phẩm spa thượng hạng', icon: 'sparkles' }
    ],
    policies: [
      'Nhận phòng từ 14:00 - Trả phòng trước 13:00 (Check-out trễ miễn phí).',
      'Dịch vụ xe đưa đón miễn phí trong bán kính 10km.',
      'Miễn phí hủy phòng trước 48 giờ.'
    ],
    rates: [
      { day: 'Ngày thường (Thứ 2 - Thứ 5)', price: '590.000₫ / đêm' },
      { day: 'Cuối tuần (Thứ 6 - Chủ Nhật)', price: '720.000₫ / đêm' },
      { day: 'Dịp Lễ & Tết', price: '890.000₫ / đêm' }
    ]
  },
  {
    id: 4,
    slug: 'premium-river-deluxe',
    category: 'deluxe',
    badge: 'Deluxe',
    name: 'Phòng Premium River Deluxe',
    price: '490.000₫',
    priceNumber: 490000,
    area: 40,
    adults: 2,
    children: 1,
    bed: '1 Giường King',
    view: 'Tầm nhìn hướng sông êm đềm',
    desc: 'All our Room have big windows to help you take a broad view of the city and nature. Căn phòng với tầm nhìn trực tiếp ra dòng sông thơ mộng, ban công lộng gió và nội thất hiện đại.',
    images: [
      '/images/room_luxury.jpg',
      '/images/room_interior_view.jpg',
      '/images/room_superior.jpg',
      '/images/room_living_lounge.jpg',
      '/images/room_suite.jpg'
    ],
    amenities: [
      { id: 'breakfast', label: 'Bữa sáng buffet thượng hạng', icon: 'coffee' },
      { id: 'water', label: 'Nước suối khoáng tự nhiên', icon: 'water' },
      { id: 'balcony', label: 'Ban công hướng sông', icon: 'door' },
      { id: 'dryer', label: 'Máy sấy tóc ion', icon: 'wind' },
      { id: 'tv', label: 'Smart TV OLED 55"', icon: 'tv' },
      { id: 'ac', label: 'Điều hòa 2 chiều', icon: 'snowflake' },
      { id: 'safe', label: 'Két sắt bảo mật', icon: 'lock' },
      { id: 'bathrobe', label: 'Áo choàng lông cừu', icon: 'shirt' },
      { id: 'wifi', label: 'Wifi tốc độ cao', icon: 'wifi' },
      { id: 'coffeemaker', label: 'Máy pha trà và cà phê', icon: 'cup' },
      { id: 'bathtub', label: 'Bồn tắm nằm cao cấp', icon: 'bath' },
      { id: 'toiletries', label: 'Bộ mỹ phẩm tự nhiên', icon: 'sparkles' }
    ],
    policies: [
      'Nhận phòng từ 14:00 - Trả phòng trước 12:00.',
      'Miễn phí hủy phòng trước 48 giờ.'
    ],
    rates: [
      { day: 'Ngày thường (Thứ 2 - Thứ 5)', price: '490.000₫ / đêm' },
      { day: 'Cuối tuần (Thứ 6 - Chủ Nhật)', price: '590.000₫ / đêm' },
      { day: 'Dịp Lễ & Tết', price: '750.000₫ / đêm' }
    ]
  },
  {
    id: 5,
    slug: 'premium-city-deluxe',
    category: 'deluxe',
    badge: 'Deluxe',
    name: 'Phòng Premium City Deluxe',
    price: '670.000₫',
    priceNumber: 670000,
    area: 20,
    adults: 2,
    children: 1,
    bed: '1 Giường đôi Queen',
    view: 'Góc nhìn đô thị & khuôn viên',
    desc: 'All our Room have big windows to help you take a broad view of the city and nature. Phòng phong cách boutique ấm cúng, thiết kế tối ưu hóa diện tích mang lại trải nghiệm tiện nghi hoàn hảo.',
    images: [
      '/images/about_lounge_hall.jpg',
      '/images/room_interior_view.jpg',
      '/images/room_superior.jpg',
      '/images/room_luxury.jpg',
      '/images/room_suite.jpg'
    ],
    amenities: [
      { id: 'breakfast', label: 'Bữa sáng miễn phí', icon: 'coffee' },
      { id: 'water', label: 'Nước suối đóng chai', icon: 'water' },
      { id: 'balcony', label: 'Cửa sổ panorama kính lớn', icon: 'door' },
      { id: 'dryer', label: 'Máy sấy tóc', icon: 'wind' },
      { id: 'tv', label: 'Smart TV 50"', icon: 'tv' },
      { id: 'ac', label: 'Điều hòa 2 chiều', icon: 'snowflake' },
      { id: 'safe', label: 'Két sắt', icon: 'lock' },
      { id: 'bathrobe', label: 'Khăn tắm mềm mại', icon: 'shirt' },
      { id: 'wifi', label: 'Wifi cáp quang', icon: 'wifi' },
      { id: 'coffeemaker', label: 'Ấm đun nước siêu tốc', icon: 'cup' },
      { id: 'bathtub', label: 'Vòi sen tắm đứng mưa nhiệt đới', icon: 'bath' },
      { id: 'toiletries', label: 'Bộ đồ dùng cá nhân', icon: 'sparkles' }
    ],
    policies: [
      'Nhận phòng từ 14:00 - Trả phòng trước 12:00.',
      'Miễn phí hủy phòng trước 24 giờ.'
    ],
    rates: [
      { day: 'Ngày thường (Thứ 2 - Thứ 5)', price: '670.000₫ / đêm' },
      { day: 'Cuối tuần (Thứ 6 - Chủ Nhật)', price: '790.000₫ / đêm' },
      { day: 'Dịp Lễ & Tết', price: '920.000₫ / đêm' }
    ]
  },
  {
    id: 6,
    slug: 'luxury',
    category: 'luxury',
    badge: 'Luxury',
    name: 'Phòng Luxury',
    price: '690.000₫',
    priceNumber: 690000,
    area: 50,
    adults: 3,
    children: 1,
    bed: '1 Giường King + 1 Sofa bed',
    view: 'Nhìn ra hồ bơi vô cực & vườn',
    desc: 'All our Room have big windows to help you take a broad view of the city and nature. Phòng Luxury với không gian mở thoáng đạt, tông màu trang nhã và dịch vụ chuẩn resort cao cấp.',
    images: [
      '/images/hotel_about.jpg',
      '/images/room_interior_view.jpg',
      '/images/room_living_lounge.jpg',
      '/images/room_superior.jpg',
      '/images/room_suite.jpg'
    ],
    amenities: [
      { id: 'breakfast', label: 'Buffet sáng quốc tế', icon: 'coffee' },
      { id: 'water', label: 'Nước trái cây tươi chào mừng', icon: 'water' },
      { id: 'balcony', label: 'Ban công rộng rãi hướng hồ bơi', icon: 'door' },
      { id: 'dryer', label: 'Máy sấy tóc chuyên nghiệp', icon: 'wind' },
      { id: 'tv', label: 'Smart TV 60"', icon: 'tv' },
      { id: 'ac', label: 'Điều hòa lọc ion âm', icon: 'snowflake' },
      { id: 'safe', label: 'Két sắt', icon: 'lock' },
      { id: 'bathrobe', label: 'Áo choàng tắm cao cấp', icon: 'shirt' },
      { id: 'wifi', label: 'Wifi tốc độ cao', icon: 'wifi' },
      { id: 'coffeemaker', label: 'Máy pha cà phê viên nén', icon: 'cup' },
      { id: 'bathtub', label: 'Bồn tắm đá cẩm thạch', icon: 'bath' },
      { id: 'toiletries', label: 'Mỹ phẩm hữu cơ cao cấp', icon: 'sparkles' }
    ],
    policies: [
      'Nhận phòng từ 14:00 - Trả phòng trước 12:00.',
      'Miễn phí hủy phòng trước 48 giờ.'
    ],
    rates: [
      { day: 'Ngày thường (Thứ 2 - Thứ 5)', price: '690.000₫ / đêm' },
      { day: 'Cuối tuần (Thứ 6 - Chủ Nhật)', price: '820.000₫ / đêm' },
      { day: 'Dịp Lễ & Tết', price: '990.000₫ / đêm' }
    ]
  },
  {
    id: 7,
    slug: 'executive-suite',
    category: 'suite',
    badge: 'Suite',
    name: 'Phòng Executive Suite',
    price: '500.000₫',
    priceNumber: 500000,
    area: 40,
    adults: 2,
    children: 1,
    bed: '1 Giường đôi King',
    view: 'Góc nhìn thung lũng & núi đá',
    desc: 'All our Room have big windows to help you take a broad view of the city and nature. Phòng Suite dành cho khách thượng lưu cần không gian làm việc và nghỉ ngơi sang trọng biệt lập.',
    images: [
      '/images/room_interior_view.jpg',
      '/images/room_living_lounge.jpg',
      '/images/room_superior.jpg',
      '/images/room_luxury.jpg',
      '/images/room_suite.jpg'
    ],
    amenities: [
      { id: 'breakfast', label: 'Bữa sáng tại Lounge riêng', icon: 'coffee' },
      { id: 'water', label: 'Nước khoáng cao cấp', icon: 'water' },
      { id: 'balcony', label: 'Ban công ngắm cảnh bình minh', icon: 'door' },
      { id: 'dryer', label: 'Máy sấy tóc', icon: 'wind' },
      { id: 'tv', label: 'Smart TV 55"', icon: 'tv' },
      { id: 'ac', label: 'Điều hòa nhiệt độ độc lập', icon: 'snowflake' },
      { id: 'safe', label: 'Két sắt', icon: 'lock' },
      { id: 'bathrobe', label: 'Áo choàng lông vũ', icon: 'shirt' },
      { id: 'wifi', label: 'Wifi bảo mật riêng', icon: 'wifi' },
      { id: 'coffeemaker', label: 'Máy pha cà phê Ý', icon: 'cup' },
      { id: 'bathtub', label: 'Bồn tắm sục ngâm mình', icon: 'bath' },
      { id: 'toiletries', label: 'Set đồ dùng cao cấp', icon: 'sparkles' }
    ],
    policies: [
      'Nhận phòng từ 14:00 - Trả phòng trước 12:00.',
      'Miễn phí hủy phòng trước 48 giờ.'
    ],
    rates: [
      { day: 'Ngày thường (Thứ 2 - Thứ 5)', price: '500.000₫ / đêm' },
      { day: 'Cuối tuần (Thứ 6 - Chủ Nhật)', price: '620.000₫ / đêm' },
      { day: 'Dịp Lễ & Tết', price: '780.000₫ / đêm' }
    ]
  },
  {
    id: 8,
    slug: 'deluxe-suite',
    category: 'suite',
    badge: 'Suite',
    name: 'Phòng Deluxe Suite',
    price: '790.000₫',
    priceNumber: 790000,
    area: 60,
    adults: 4,
    children: 2,
    bed: '2 Giường King lớn',
    view: 'View hồ bơi & đồi thông',
    desc: 'All our Room have big windows to help you take a broad view of the city and nature. Không gian gia đình rộng lớn với 2 giường King êm ái, phòng khách riêng và khu vực thư giãn ngoài trời.',
    images: [
      '/images/about_pool_relax.jpg',
      '/images/room_living_lounge.jpg',
      '/images/room_interior_view.jpg',
      '/images/room_superior.jpg',
      '/images/room_suite.jpg'
    ],
    amenities: [
      { id: 'breakfast', label: 'Bữa sáng buffet cho 4 khách', icon: 'coffee' },
      { id: 'water', label: 'Nước khoáng & đồ uống chào mừng', icon: 'water' },
      { id: 'balcony', label: 'Hiên thư giãn ngoài trời', icon: 'door' },
      { id: 'dryer', label: 'Máy sấy tóc ion', icon: 'wind' },
      { id: 'tv', label: '2 Tivi thông minh 55"', icon: 'tv' },
      { id: 'ac', label: 'Điều hòa độc lập từng phòng', icon: 'snowflake' },
      { id: 'safe', label: 'Két sắt', icon: 'lock' },
      { id: 'bathrobe', label: 'Áo choàng tắm gia đình', icon: 'shirt' },
      { id: 'wifi', label: 'Wifi phủ sóng toàn căn', icon: 'wifi' },
      { id: 'coffeemaker', label: 'Quầy trà & cà phê tự phục vụ', icon: 'cup' },
      { id: 'bathtub', label: 'Bồn tắm đôi ngắm cảnh', icon: 'bath' },
      { id: 'toiletries', label: 'Bộ vệ sinh thảo mộc', icon: 'sparkles' }
    ],
    policies: [
      'Nhận phòng từ 14:00 - Trả phòng trước 12:00.',
      'Miễn phí hủy phòng trước 48 giờ.'
    ],
    rates: [
      { day: 'Ngày thường (Thứ 2 - Thứ 5)', price: '790.000₫ / đêm' },
      { day: 'Cuối tuần (Thứ 6 - Chủ Nhật)', price: '950.000₫ / đêm' },
      { day: 'Dịp Lễ & Tết', price: '1.190.000₫ / đêm' }
    ]
  },
  {
    id: 9,
    slug: 'deluxe',
    category: 'deluxe',
    badge: 'Deluxe',
    name: 'Phòng Deluxe',
    price: '880.000₫',
    priceNumber: 880000,
    area: 60,
    adults: 2,
    children: 1,
    bed: '1 Giường đôi King',
    view: 'Nhìn ra hồ bơi & non nước',
    desc: 'All our Room have big windows to help you take a broad view of the city and nature. Không gian nghỉ ngơi yên bình với phong cách kiến trúc nhiệt đới mộc mạc hòa quyện nét sang trọng.',
    images: [
      '/images/room_luxury.jpg',
      '/images/room_interior_view.jpg',
      '/images/room_superior.jpg',
      '/images/room_living_lounge.jpg',
      '/images/room_suite.jpg'
    ],
    amenities: [
      { id: 'breakfast', label: 'Bữa sáng thượng hạng', icon: 'coffee' },
      { id: 'water', label: 'Nước suối khoáng', icon: 'water' },
      { id: 'balcony', label: 'Ban công ngắm hoàng hôn', icon: 'door' },
      { id: 'dryer', label: 'Máy sấy tóc', icon: 'wind' },
      { id: 'tv', label: 'Smart TV 55"', icon: 'tv' },
      { id: 'ac', label: 'Điều hòa 2 chiều', icon: 'snowflake' },
      { id: 'safe', label: 'Két sắt', icon: 'lock' },
      { id: 'bathrobe', label: 'Áo choàng mềm', icon: 'shirt' },
      { id: 'wifi', label: 'Wifi cáp quang', icon: 'wifi' },
      { id: 'coffeemaker', label: 'Máy pha cà phê', icon: 'cup' },
      { id: 'bathtub', label: 'Bồn tắm ngâm thảo mộc', icon: 'bath' },
      { id: 'toiletries', label: 'Mỹ phẩm thiên nhiên', icon: 'sparkles' }
    ],
    policies: [
      'Nhận phòng từ 14:00 - Trả phòng trước 12:00.',
      'Miễn phí hủy phòng trước 48 giờ.'
    ],
    rates: [
      { day: 'Ngày thường (Thứ 2 - Thứ 5)', price: '880.000₫ / đêm' },
      { day: 'Cuối tuần (Thứ 6 - Chủ Nhật)', price: '990.000₫ / đêm' },
      { day: 'Dịp Lễ & Tết', price: '1.250.000₫ / đêm' }
    ]
  },
  {
    id: 10,
    slug: 'royal-villa',
    category: 'villa',
    badge: 'Villa',
    name: 'Biệt Thự Hoàng Gia (Royal Villa)',
    price: '1.250.000₫',
    priceNumber: 1250000,
    area: 120,
    adults: 6,
    children: 3,
    bed: '3 Giường King phòng ngủ riêng',
    view: 'Hồ bơi riêng & sân vườn',
    desc: 'All our Room have big windows to help you take a broad view of the city and nature. Biệt thự riêng biệt với hồ bơi vô cực riêng tư, phòng khách rộng lớn và quản gia phục vụ xuyên suốt kỳ nghỉ.',
    images: [
      '/images/hero_bg.jpg',
      '/images/room_interior_view.jpg',
      '/images/room_living_lounge.jpg',
      '/images/hotel_pool.jpg',
      '/images/room_suite.jpg'
    ],
    amenities: [
      { id: 'breakfast', label: 'Bữa sáng riêng tại biệt thự', icon: 'coffee' },
      { id: 'water', label: 'Trái cây & rượu vang chào mừng', icon: 'water' },
      { id: 'balcony', label: 'Hồ bơi riêng biệt 40m²', icon: 'door' },
      { id: 'dryer', label: 'Máy sấy tóc Dyson', icon: 'wind' },
      { id: 'tv', label: 'Hệ thống Smart TV 75"', icon: 'tv' },
      { id: 'ac', label: 'Điều hòa thông minh', icon: 'snowflake' },
      { id: 'safe', label: 'Két sắt bảo mật', icon: 'lock' },
      { id: 'bathrobe', label: 'Set áo choàng lụa', icon: 'shirt' },
      { id: 'wifi', label: 'Wifi riêng biệt siêu tốc', icon: 'wifi' },
      { id: 'coffeemaker', label: 'Quầy bar cao cấp', icon: 'cup' },
      { id: 'bathtub', label: 'Bồn tắm sục ngoài trời', icon: 'bath' },
      { id: 'toiletries', label: 'Mỹ phẩm cao cấp nhập khẩu', icon: 'sparkles' }
    ],
    policies: [
      'Nhận phòng từ 14:00 - Trả phòng trước 13:00.',
      'Miễn phí đưa đón sân bay bằng xe limousine.',
      'Miễn phí hủy phòng trước 72 giờ.'
    ],
    rates: [
      { day: 'Ngày thường (Thứ 2 - Thứ 5)', price: '1.250.000₫ / đêm' },
      { day: 'Cuối tuần (Thứ 6 - Chủ Nhật)', price: '1.550.000₫ / đêm' },
      { day: 'Dịp Lễ & Tết', price: '1.950.000₫ / đêm' }
    ]
  }
]

export const getRoomByIdOrSlug = (identifier) => {
  if (!identifier) return ROOMS_DATA[0]
  const str = String(identifier).toLowerCase()
  return (
    ROOMS_DATA.find((r) => String(r.id) === str || r.slug === str) ||
    ROOMS_DATA[0]
  )
}
