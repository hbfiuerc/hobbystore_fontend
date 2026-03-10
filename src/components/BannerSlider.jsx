import { Carousel, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const BannerSlider = () => {
    const { t } = useTranslation();

    // Dữ liệu giả lập cho các banner (Sau này bạn có thể gọi API từ Backend để lấy danh sách này)
    const banners = [
        {
            id: 1,
            image: "https://images.unsplash.com/photo-1612458422475-4039239462c0?q=80&w=1920&auto=format&fit=crop", // Thay bằng link ảnh thật của bạn (VD: ảnh Gundam)
            title: "Gundam Series",
            subtitle: "KHÁM PHÁ THẾ GIỚI GUNDAM",
            description: "Mô hình lắp ráp chính hãng từ Bandai Namco Nhật Bản.",
            link: "/products?series=gundam",
            buttonText: "Khám phá ngay"
        },
        {
            id: 2,
            image: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=1920&auto=format&fit=crop", // Ảnh mẫu Anime/Figure
            title: "Nendoroid Collection",
            subtitle: "ĐÁNG YÊU & NHỎ GỌN",
            description: "Sưu tầm ngay những nhân vật yêu thích của bạn dưới hình dáng Nendoroid siêu dễ thương.",
            link: "/products?category=nendoroid",
            buttonText: "Mua ngay"
        },
        {
            id: 3,
            image: "https://images.unsplash.com/photo-1542835948-cc184084bd33?q=80&w=1920&auto=format&fit=crop", // Ảnh mẫu Manga/Truyện tranh
            title: "Siêu Sale Tháng 3",
            subtitle: "GIẢM GIÁ LÊN ĐẾN 50%",
            description: "Ưu đãi cực khủng cho hàng loạt mô hình và ấn phẩm Manga chuẩn Nhật.",
            link: "/products?sale=true",
            buttonText: "Săn sale ngay"
        }
    ];

    return (
        <Carousel fade nextLabel="" prevLabel="" indicators={true} className="mb-5 shadow-sm">
            {banners.map((banner) => (
                <Carousel.Item key={banner.id} style={{ height: '500px' }}>
                    {/* Lớp phủ màu đen trong suốt để chữ dễ đọc hơn trên nền ảnh */}
                    <div 
                        className="position-absolute w-100 h-100 bg-dark" 
                        style={{ opacity: '0.5', zIndex: 1 }}
                    ></div>
                    
                    {/* Ảnh Banner */}
                    <img
                        className="d-block w-100 h-100"
                        src={banner.image}
                        alt={banner.title}
                        style={{ objectFit: 'cover' }}
                    />
                    
                    {/* Nội dung chữ trên Banner */}
                    <Carousel.Caption className="d-flex flex-column justify-content-center align-items-center h-100 pb-0" style={{ zIndex: 2 }}>
                        <h1 className="display-3 fw-bold text-white text-uppercase text-shadow mb-1">
                            {banner.title}
                        </h1>
                        <h3 className="text-warning fw-bold mb-3">{banner.subtitle}</h3>
                        <p className="fs-5 text-light d-none d-md-block mb-4" style={{ maxWidth: '600px' }}>
                            {banner.description}
                        </p>
                        <Button as={Link} to={banner.link} variant="primary" size="lg" className="rounded-pill px-5 fw-bold text-uppercase">
                            {banner.buttonText}
                        </Button>
                    </Carousel.Caption>
                </Carousel.Item>
            ))}
        </Carousel>
    );
};

export default BannerSlider;