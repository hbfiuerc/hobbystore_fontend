import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// 1. Khai báo "Từ điển" cho các ngôn ngữ
const resources = {
  vi: {
    translation: {
      header: {
        home: "Trang chủ",
        history: "Lịch sử đơn hàng",
        cart: "Giỏ hàng",
        login: "Đăng nhập",
        register: "Đăng ký",
        searchPlaceholder: "Tìm kiếm mô hình, gundam, nendoroid...",
        hello: "Xin chào",
        profile: "Hồ sơ cá nhân",
        admin: "Trang Quản Trị",
        logout: "Đăng xuất",
        categories: "Danh mục",
        series: "Series",
        manufacturers: "Hãng sản xuất"
      },
      home: {
        hero1: {
          title: "Khám Phá Thế Giới Gundam",
          desc: "Mô hình lắp ráp chính hãng từ Bandai Namco Nhật Bản."
        },
        hero2: {
          title: "Nendoroid Dễ Thương",
          desc: "Pre-order ngay các mẫu Nendoroid mới nhất từ Good Smile Company."
        },
        trust1: {
          title: "Giao Hàng Tốc Độ",
          desc: "Miễn phí vận chuyển cho đơn hàng từ 1.000.000đ"
        },
        trust2: {
          title: "Chính Hãng 100%",
          desc: "Cam kết hàng nhập khẩu trực tiếp từ Nhật Bản"
        },
        trust3: {
          title: "Hỗ Trợ Tận Tâm",
          desc: "Tư vấn chọn mẫu và hỗ trợ lắp ráp mô hình"
        },
        latestProducts: "Sản phẩm mới nhất",
        viewDetail: "XEM CHI TIẾT",
        emptyTitle: "Hiện chưa có sản phẩm nào.",
        emptyDesc: "Vui lòng quay lại sau nhé!"
      },
      orders: {
        title: "Lịch sử đơn hàng",
        empty: "Bạn chưa có đơn hàng nào.",
        shopMore: "Tiếp tục mua sắm",
        orderId: "Mã Đơn",
        date: "Ngày đặt",
        product: "Sản phẩm",
        total: "Tổng tiền",
        status: "Trạng thái",
        action: "Hành động",
        viewDetail: "Xem chi tiết",
        statusPending: "Chờ xử lý",
        statusProcessing: "Đang chuẩn bị hàng",
        statusShipped: "Đang giao hàng",
        statusCompleted: "Hoàn thành",
        statusCancelled: "Đã hủy",
        others: "món khác"
      },
      cart: {
        title: "Giỏ Hàng Của Bạn",
        product: "Sản phẩm",
        price: "Đơn giá",
        quantity: "Số lượng",
        total: "Thành tiền",
        summary: "Tóm tắt đơn hàng",
        tempPrice: "Tạm tính:",
        shipping: "Phí vận chuyển:",
        free: "Miễn phí",
        finalTotal: "TỔNG CỘNG:",
        checkout: "TIẾN HÀNH THANH TOÁN",
        delete: "Xóa"
      },
      checkout: {
        title: "Thanh Toán Đơn Hàng",
        shippingInfo: "Thông tin giao hàng",
        fullName: "Họ và tên người nhận",
        fullNamePlaceholder: "Nhập họ và tên",
        phone: "Số điện thoại",
        phonePlaceholder: "Nhập số điện thoại",
        address: "Địa chỉ nhận hàng cụ thể",
        addressPlaceholder: "Số nhà, Tên đường, Phường/Xã, Quận/Huyện, Tỉnh/Thành phố",
        paymentMethod: "Phương thức thanh toán",
        cod: "Thanh toán khi nhận hàng (COD)",
        vnpay: "Thanh toán qua VNPAY",
        orderSummary: "Sản phẩm trong đơn",
        tempPrice: "Tạm tính:",
        shippingFee: "Phí vận chuyển:",
        free: "Miễn phí",
        total: "TỔNG THANH TOÁN:",
        processing: "ĐANG XỬ LÝ...",
        confirmBtn: "XÁC NHẬN ĐẶT HÀNG",
        backToCart: "Quay lại giỏ hàng",
        errLogin: "Vui lòng đăng nhập để tiến hành đặt hàng!",
        errFillAll: "Vui lòng điền đầy đủ thông tin giao hàng.",
        success: "Đặt hàng thành công! Cảm ơn bạn đã mua sắm.",
        errCreate: "Có lỗi xảy ra khi tạo đơn hàng. Vui lòng thử lại."
      }
    }
  },
  ja: {
    translation: {
      header: {
        home: "ホーム",
        history: "注文履歴",
        cart: "カート",
        login: "ログイン",
        register: "登録",
        searchPlaceholder: "フィギュア、ガンダム、ねんどろいどを検索...",
        hello: "こんにちは",
        profile: "プロフィール",
        admin: "管理者ページ",
        logout: "ログアウト",
        categories: "カテゴリ",
        series: "シリーズ",
        manufacturers: "メーカー"
      },
      home: {
        hero1: {
          title: "ガンダムの世界を探索",
          desc: "バンダイナムコジャパンの公式組み立てモデル。"
        },
        hero2: {
          title: "かわいいねんどろいど",
          desc: "グッドスマイルカンパニーの最新ねんどろいどを今すぐ予約。"
        },
        trust1: {
          title: "迅速な配送",
          desc: "1,000,000VND以上のご注文で送料無料"
        },
        trust2: {
          title: "100%正規品",
          desc: "日本からの直接輸入を保証します"
        },
        trust3: {
          title: "献身的なサポート",
          desc: "モデル選びのご相談や組み立てサポート"
        },
        latestProducts: "最新商品",
        viewDetail: "詳細を見る",
        emptyTitle: "現在商品はありません。",
        emptyDesc: "後でまた戻ってきてください！"
      },
      orders: {
        title: "注文履歴",
        empty: "注文はまだありません。",
        shopMore: "買い物を続ける",
        orderId: "注文番号",
        date: "注文日",
        product: "商品",
        total: "合計金額",
        status: "ステータス",
        action: "アクション",
        viewDetail: "詳細を見る",
        statusPending: "処理中",
        statusProcessing: "準備中",
        statusShipped: "配送中",
        statusCompleted: "完了",
        statusCancelled: "キャンセル",
        others: "他のアイテム"
      },
      cart: {
        title: "ショッピングカート",
        product: "商品",
        price: "単価",
        quantity: "数量",
        total: "合計",
        summary: "注文の概要",
        tempPrice: "小計:",
        shipping: "送料:",
        free: "無料",
        finalTotal: "合計:",
        checkout: "レジに進む",
        delete: "削除"
      },
      checkout: {
        title: "注文の支払い",
        shippingInfo: "配送情報",
        fullName: "受取人の氏名",
        fullNamePlaceholder: "氏名を入力してください",
        phone: "電話番号",
        phonePlaceholder: "電話番号を入力してください",
        address: "具体的な配送先住所",
        addressPlaceholder: "市区町村、番地、建物名など",
        paymentMethod: "お支払い方法",
        cod: "代金引換（COD）",
        vnpay: "VNPayオンライン決済",
        orderSummary: "注文内容",
        tempPrice: "小計:",
        shippingFee: "送料:",
        free: "無料",
        total: "合計:",
        processing: "処理中...",
        confirmBtn: "注文を確定する",
        backToCart: "カートに戻る",
        errLogin: "注文手続きに進むにはログインしてください！",
        errFillAll: "配送情報をすべて入力してください。",
        success: "注文が成功しました！お買い上げありがとうございます。",
        errCreate: "注文の作成中にエラーが発生しました。もう一度お試しください。"
      }
      
    }
  }
};

// 2. Khởi tạo i18n
i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: "vi", // Ngôn ngữ mặc định ban đầu
    fallbackLng: "vi", // Nếu lỗi thì tự về tiếng Việt
    interpolation: {
      escapeValue: false 
    }
  });

export default i18n;