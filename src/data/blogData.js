export const BLOG_CATEGORIES = [
  'Tất cả',
  'Tin tức',
  'Ưu đãi',
  'Sự kiện',
  'Xu hướng',
  'Ẩm thực',
  'Trải nghiệm'
]

export const BLOG_POSTS = [
  {
    id: 1,
    slug: 'xu-huong-du-lich-nghi-duong-2026',
    image: '/images/hotel_about.jpg',
    category: 'Xu hướng',
    title: 'Xu Hướng Du Lịch Nghỉ Dưỡng 2026: Những Điểm Đến Được Yêu Thích',
    excerpt: 'Khám phá những xu hướng du lịch nghỉ dưỡng mới nhất năm 2026 và cách Areca Resort đáp ứng nhu cầu của du khách hiện đại với không gian xanh và dịch vụ đẳng cấp quốc tế.',
    author: 'Nguyễn Hương',
    authorRole: 'Biên tập viên Du lịch & Phong cách sống',
    authorAvatar: '/images/avatar_customer_1.jpg',
    authorBio: 'Với hơn 8 năm gắn bó trong lĩnh vực du lịch và lữ hành cao cấp, Hương luôn mang đến những góc nhìn sâu sắc về văn hóa bản địa và xu hướng nghỉ dưỡng bền vững.',
    date: '2026-09-15',
    dateDisplay: '15 Tháng 9, 2026',
    readTime: '5 phút đọc',
    views: 4821,
    likes: 312,
    featured: true,
    tags: ['du lịch', 'nghỉ dưỡng', 'xu hướng 2026', 'ninh bình', 'areca resort'],
    content: {
      lead: 'Năm 2026 đánh dấu sự chuyển dịch mạnh mẽ trong hành vi du lịch của du khách thượng lưu: từ những chuyến đi "check-in" vội vã sang xu hướng nghỉ dưỡng tĩnh tại, tái tạo năng lượng thể chất và gắn kết sâu sắc cùng thiên nhiên nguyên bản.',
      sections: [
        {
          id: 'wellness-retreat',
          heading: '1. Nghỉ Dưỡng Chữa Lành (Wellness Retreat) Lên Ngôi',
          text: 'Không đơn thuần chỉ là một kỳ nghỉ dưỡng tiện nghi, du khách ngày nay tìm kiếm các điểm đến giúp tái tạo nguồn năng lượng tích cực sau những chuỗi ngày làm việc căng thẳng tại đô thị. Tại Areca Resort & Spa Ninh Bình, các gói trị liệu Spa thảo mộc cổ truyền kết hợp Yoga bình minh bên hồ bơi vô cực đang trở thành lựa chọn ưu tiên hàng đầu của nhiều gia đình và cặp đôi.',
          image: '/images/services_spa_indoor.jpg',
          imageCaption: 'Khu trị liệu Spa thảo mộc chuyên sâu với hương thơm tinh dầu tự nhiên tại Areca Resort'
        },
        {
          id: 'sustainable-travel',
          heading: '2. Du Lịch Xanh Và Phát Triển Bền Vững (Eco-Friendly Luxury)',
          text: 'Ý thức bảo vệ môi trường đã trở thành tiêu chí lựa chọn quan trọng của du khách hiện đại. Khái niệm "sang trọng có trách nhiệm" (Responsible Luxury) được Areca Resort hiện thực hóa thông qua việc hạn chế 95% rác thải nhựa dùng một lần, sử dụng năng lượng mặt trời cho hệ thống sưởi nước và kiến trúc không gian mở đón tối đa ánh sáng và gió trời tự nhiên.',
          quote: 'Sang trọng đích thực không nằm ở sự phô trương xa hoa, mà là cảm giác an yên tuyệt đối khi bạn được hòa mình trọn vẹn vào hơi thở của đất trời.',
          quoteAuthor: 'Tổng Giám Đốc Điều Hành — Areca Resort & Spa'
        },
        {
          id: 'local-cuisine',
          heading: '3. Khám Phá Ẩm Thực Bản Địa Tinh Tế (Farm-to-Table Experience)',
          text: 'Xu hướng ẩm thực "từ nông trại đến bàn ăn" mang đến những hương vị tươi ngon thuần khiết nhất. Nhà hàng Sen Vàng tại resort tự hào mang đến thực đơn mùa thu độc đáo, kết hợp giữa đặc sản dê núi Ninh Bình, cơm cháy truyền thống và rau hữu cơ được trồng trực tiếp tại nông trang sinh thái của khu nghỉ dưỡng.',
          image: '/images/about_pool_relax.jpg',
          imageCaption: 'Không gian ẩm thực ven hồ lộng gió, nơi các giác quan được đánh thức trọn vẹn'
        },
        {
          id: 'smart-hospitality',
          heading: '4. Ứng Dụng Công Nghệ Không Chạm Trong Trải Nghiệm Khách Hàng',
          text: 'Công nghệ thông minh giúp việc nhận phòng, tùy chỉnh tiện ích buồng phòng và gọi dịch vụ ẩm thực trở nên nhanh chóng và liền mạch hơn bao giờ hết, đồng thời vẫn giữ nguyên nét hiếu khách ấm áp truyền thống của đội ngũ nhân viên phục vụ tận tâm.'
        }
      ],
      proTips: [
        'Nên đặt phòng trước ít nhất 2–3 tuần để có được các căn Villa hướng hồ có góc nhìn đẹp nhất.',
        'Tham gia buổi thiền chuông xoay Tây Tạng miễn phí vào sáng thứ Bảy hàng tuần.',
        'Đừng quên mang theo trang phục nhẹ nhàng, thoáng khí để có những bức ảnh check-in tuyệt đẹp.'
      ]
    },
    comments: [
      {
        id: 1,
        author: 'Hoàng Minh Quân',
        avatar: '/images/avatar_customer_2.jpg',
        date: '16/09/2026 lúc 09:30',
        content: 'Bài viết rất hữu ích và phân tích đúng thực tế! Gia đình mình vừa có chuyến nghỉ dưỡng 3 ngày 2 đêm tại đây, không gian thật sự yên bình và dịch vụ rất chu đáo.'
      },
      {
        id: 2,
        author: 'Đặng Mai Lan',
        avatar: '/images/avatar_customer_1.jpg',
        date: '16/09/2026 lúc 14:15',
        content: 'Món ăn tại nhà hàng Sen Vàng thực sự để lại ấn tượng sâu đậm, nhất là các món dê núi chế biến rất tinh tế. Chắc chắn sẽ quay lại vào dịp cuối năm!'
      }
    ]
  },
  {
    id: 2,
    slug: 'uu-dai-dac-biet-cuoi-nam-2026',
    image: '/images/room_suite.jpg',
    category: 'Ưu đãi',
    title: 'Ưu Đãi Đặc Biệt Cuối Năm 2026: Giảm 40% Phòng Suite & Luxury',
    excerpt: 'Areca Resort mang đến gói nghỉ dưỡng gia đình đặc biệt với nhiều ưu đãi hấp dẫn cho kỳ nghỉ cuối năm, bao gồm bữa sáng miễn phí và vé vui chơi cho trẻ em.',
    author: 'Trần Minh',
    authorRole: 'Trưởng phòng Trải nghiệm Khách hàng',
    authorAvatar: '/images/avatar_customer_2.jpg',
    authorBio: 'Chuyên gia tư vấn các hành trình nghỉ dưỡng cao cấp và quản lý chất lượng dịch vụ phòng tại Areca Resort.',
    date: '2026-09-10',
    dateDisplay: '10 Tháng 9, 2026',
    readTime: '4 phút đọc',
    views: 6103,
    likes: 487,
    featured: false,
    tags: ['ưu đãi', 'phòng suite', 'giảm giá', 'khuyến mãi', 'cuối năm'],
    content: {
      lead: 'Chào đón mùa lễ hội rộn ràng cuối năm 2026, Areca Resort & Spa trân trọng gửi tới quý khách chương trình ưu đãi tri ân lớn nhất năm với mức giảm lên đến 40% cho tất cả các hạng phòng cao cấp Suite và Luxury.',
      sections: [
        {
          id: 'promo-details',
          heading: '1. Chi Tiết Gói Ưu Đãi Mùa Lễ Hội',
          text: 'Chương trình áp dụng cho các lượt đặt phòng lưu trú từ ngày 15/10/2026 đến hết 31/12/2026. Du khách sẽ được tận hưởng trọn vẹn không gian phòng President Suite rộng 85m² hoặc phòng Luxury view hồ bơi với mức giá vô cùng hấp dẫn.',
          image: '/images/room_interior_view.jpg',
          imageCaption: 'Phòng Suite hoàng gia với tầm nhìn panorama tráng lệ đang áp dụng mức giá ưu đãi'
        },
        {
          id: 'complimentary-services',
          heading: '2. Đặc Quyền Đi Kèm Miễn Phí',
          text: 'Mỗi gói phòng đều bao gồm bữa sáng buffet quốc tế thượng hạng mỗi ngày, tiệc trà chiều ngắm hoàng hôn tại Lounge, xe đưa đón tận nơi từ Hà Nội và giảm 30% cho tất cả các dịch vụ Spa chăm sóc sức khỏe.',
          quote: 'Mỗi khoảnh khắc tại Areca Resort là một kỷ niệm ngọt ngào được chăm chút bằng lòng hiếu khách chân thành nhất.',
          quoteAuthor: 'Bộ phận Chăm sóc Khách hàng Areca'
        }
      ],
      proTips: [
        'Nhập mã khuyến mãi ARECAVIP tại bước thanh toán để nhận thêm quà tặng nến thơm thảo mộc.',
        'Ưu đãi có số lượng giới hạn cho mỗi ngày cuối tuần.'
      ]
    },
    comments: [
      {
        id: 1,
        author: 'Vũ Thanh Thảo',
        avatar: '/images/avatar_customer_1.jpg',
        date: '11/09/2026 lúc 10:20',
        content: 'Chính sách ưu đãi rất tuyệt vời! Mình vừa đặt xong phòng Suite cho bố mẹ nhân kỷ niệm 30 năm ngày cưới.'
      }
    ]
  },
  {
    id: 3,
    slug: 'khai-truong-khu-spa-wellness-moi',
    image: '/images/hotel_pool.jpg',
    category: 'Tin tức',
    title: 'Khai Trương Khu SPA & Wellness Mới Với Công Nghệ Hiện Đại',
    excerpt: 'Chúng tôi vui mừng thông báo khai trương khu SPA và Wellness mới với các liệu pháp trị liệu tiên tiến, hồ tắm khoáng thiên nhiên và phòng nghỉ riêng tư.',
    author: 'Lê Thu Hà',
    authorRole: 'Giám đốc Trung tâm Sức khỏe & Spa',
    authorAvatar: '/images/avatar_customer_1.jpg',
    authorBio: 'Hơn 12 năm nghiên cứu các phương pháp trị liệu thảo mộc phương Đông và thủy liệu pháp châu Âu.',
    date: '2026-09-05',
    dateDisplay: '05 Tháng 9, 2026',
    readTime: '3 phút đọc',
    views: 3298,
    likes: 215,
    featured: false,
    tags: ['spa', 'wellness', 'khai trương', 'sức khỏe'],
    content: {
      lead: 'Khu phức hợp Chăm sóc Sức khỏe Areca Wellness chính thức đi vào hoạt động, mở ra thiên đường thư giãn đẳng cấp giữa thiên nhiên Ninh Bình.',
      sections: [
        {
          id: 'spa-facilities',
          heading: '1. Không Gian Thủy Liệu Pháp Đỉnh Cao',
          text: 'Được thiết kế với kiến trúc lấy cảm hứng từ suối khoáng tự nhiên, khu Spa sở hữu 12 phòng trị liệu VIP, hồ khoáng nóng Onsen phong cách Nhật Bản và phòng xông hơi đá muối Himalaya khử khuẩn.',
          image: '/images/services_spa_indoor.jpg',
          imageCaption: 'Phòng xông hơi và ngâm khoáng thảo dược cổ truyền'
        }
      ],
      proTips: [
        'Nên đặt lịch trị liệu trước 2 tiếng để kỹ thuật viên chuẩn bị thảo mộc tươi phù hợp với thể trạng.'
      ]
    },
    comments: []
  },
  {
    id: 4,
    slug: 'menu-mua-thu-2026',
    image: '/images/about_lounge_hall.jpg',
    category: 'Ẩm thực',
    title: 'Menu Mùa Thu 2026: Hành Trình Vị Giác Từ Đặc Sản Địa Phương',
    excerpt: 'Nhà hàng Areca giới thiệu thực đơn mùa thu đặc sắc với hơn 50 món ăn được lấy cảm hứng từ ẩm thực cố đô truyền thống, kết hợp tinh tế với phong cách hiện đại.',
    author: 'Phạm Gia Bảo',
    authorRole: 'Bếp Trưởng Điều Hành',
    authorAvatar: '/images/avatar_customer_2.jpg',
    authorBio: 'Bếp trưởng với đam mê nâng tầm nguyên liệu nông sản Việt đạt chuẩn sao Michelin.',
    date: '2026-08-28',
    dateDisplay: '28 Tháng 8, 2026',
    readTime: '6 phút đọc',
    views: 5412,
    likes: 398,
    featured: false,
    tags: ['ẩm thực', 'nhà hàng', 'mùa thu', 'đặc sản'],
    content: {
      lead: 'Mùa thu Ninh Bình luôn mang theo hương vị dịu ngọt của cây trái và sự đậm đà của các đặc sản trứ danh qua bàn tay tài hoa của các đầu bếp hàng đầu.',
      sections: [
        {
          id: 'signature-dishes',
          heading: '1. Tinh Hoa Ẩm Thực Vùng Cố Đô',
          text: 'Từ món gỏi cá hồi Tam Cốc thanh mát đến món sườn cừu đút lò sốt tiêu xanh, mỗi món ăn là một bản giao hưởng trọn vẹn của vị giác và nghệ thuật trình bày ẩm thực đương đại.',
          image: '/images/room_living_lounge.jpg',
          imageCaption: 'Không gian tiệc tối ấm cúng và sang trọng'
        }
      ],
      proTips: [
        'Trải nghiệm bàn ăn ngoài trời lúc hoàng hôn để ngắm trọn vẹn cảnh sắc lung linh của hồ bơi resort.'
      ]
    },
    comments: []
  }
]

export const getBlogPostByIdOrSlug = (identifier) => {
  if (!identifier) return BLOG_POSTS[0]
  const str = String(identifier).toLowerCase()
  return (
    BLOG_POSTS.find((p) => String(p.id) === str || p.slug === str) ||
    BLOG_POSTS[0]
  )
}
