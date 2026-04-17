import { Carousel, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const BannerSlider = () => {
    const { t } = useTranslation();

    const banners = [
        {
            id: 1,
            image: "public/images/banners/image1.png",
            title: "Gundam Series",
            subtitle: "KHÁM PHÁ THẾ GIỚI GUNDAM",
            description: "Mô hình lắp ráp chính hãng từ Bandai Namco Nhật Bản.",
            link: "/products?series=gundam",
            buttonText: "Khám phá ngay"
        },
        {
            id: 2,
            image: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=1920&auto=format&fit=crop",
            title: "Nendoroid Collection",
            subtitle: "ĐÁNG YÊU & NHỎ GỌN",
            description: "Sưu tầm ngay những nhân vật yêu thích của bạn dưới hình dáng Nendoroid.",
            link: "/products?category=nendoroid",
            buttonText: "Mua ngay"
        },
        {
            id: 3,
            image: "public/images/banners/image.png",
            title: "Siêu Sale",
            subtitle: "GIẢM GIÁ LÊN ĐẾN 50%",
            description: "Ưu đãi cực khủng cho mô hình và Manga.",
            link: "/products?sale=true",
            buttonText: "Săn sale ngay"
        }
    ];

    return (
        <Carousel
            fade
            interval={4000}
            pause="hover"
            nextLabel=""
            prevLabel=""
            indicators={true}
            className="mb-5 shadow-sm"
        >
            {banners.map((banner) => (
                <Carousel.Item key={banner.id} style={{ height: '500px' }}>
                    
                    <div 
                        className="position-absolute w-100 h-100"
                        style={{
                            background: "linear-gradient(to top, rgba(0,0,0,0.7), rgba(0,0,0,0.2))",
                            zIndex: 1
                        }}
                    ></div>

                    <img
                        className="d-block w-100 h-100"
                        src={banner.image}
                        alt={banner.title}
                        loading="lazy"
                        style={{ objectFit: 'cover' }}
                    />

                    <Carousel.Caption
                        className="d-flex flex-column justify-content-center align-items-center h-100 pb-0"
                        style={{ zIndex: 2 }}
                    >
                        <h1
                            className="display-3 fw-bold text-white text-uppercase mb-2"
                            style={{ textShadow: '0 4px 15px rgba(0,0,0,0.8)' }}
                        >
                            {banner.title}
                        </h1>

                        <h3 className="text-warning fw-bold mb-3">
                            {banner.subtitle}
                        </h3>

                        <p
                            className="fs-5 text-light d-none d-md-block mb-4"
                            style={{ maxWidth: '600px' }}
                        >
                            {banner.description}
                        </p>

                        <Button
                            as={Link}
                            to={banner.link}
                            variant={banner.id === 3 ? "danger" : "primary"}
                            size="lg"
                            className="rounded-pill px-5 fw-bold text-uppercase"
                        >
                            {banner.buttonText}
                        </Button>
                    </Carousel.Caption>
                </Carousel.Item>
            ))}
        </Carousel>
    );
};

export default BannerSlider;