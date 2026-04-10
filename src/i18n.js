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
        manufacturers: "Hãng sản xuất",
        addresses: "Sổ địa chỉ",
        preorderGuide: "Hướng dẫn Pre-order",
        blogs: "Tin tức"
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
        changeAddress: "Thay đổi",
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
      },
      profile: {
        title: "Hồ Sơ Của Tôi",
        accountInfo: "Thông tin tài khoản:",
        emailLabel: "Email đăng nhập",
        emailNote: "Email không thể thay đổi.",
        fullName: "Họ và tên",
        phone: "Số điện thoại",
        addressTitle: "Địa chỉ nhận hàng",
        savedAddress: "Đang lưu:",
        noInfo: "Chưa có thông tin",
        updateAddress: "Cập nhật địa chỉ mới (Chọn từ danh sách):",
        selectProvince: "-- Chọn Tỉnh/Thành --",
        selectDistrict: "-- Chọn Quận/Huyện --",
        selectWard: "-- Chọn Phường/Xã --",
        streetPlaceholder: "Nhập Số nhà, Tên đường/Ngõ/Xóm...",
        saveBtn: "Lưu thay đổi",
        errLoad: "Không thể tải thông tin cá nhân!",
        successUpdate: "Cập nhật hồ sơ thành công!",
        errUpdate: "Lỗi cập nhật: ",
        sysErr: "Lỗi hệ thống",
        manageAddress: "Quản lý sổ địa chỉ"
      },
      
      product: {
        notFound: "Không tìm thấy sản phẩm!",
        unknownName: "Sản phẩm",
        addedToCart: "Đã thêm sản phẩm vào giỏ hàng!",
        viewCart: "Xem giỏ hàng ngay",
        infoTitle: "Thông tin sản phẩm",
        noDesc: "Chưa có thông tin mô tả chi tiết cho sản phẩm này.",
        readMore: "Xem thêm ∨",
        collapse: "Thu gọn ∧",
        statusInStock: "Có sẵn hàng",
        statusOutOfStock: "Hết hàng",
        statusPreOrder: "Pre-order (Đặt trước)",
        sku: "Mã SP:",
        sold: "Đã bán:",
        manufacturer: "Nhà sản xuất:",
        series: "Series (Tác phẩm):",
        category: "Danh mục:",
        updating: "Đang cập nhật",
        contactPreOrder: "LIÊN HỆ ĐẶT TRƯỚC QUA FACEBOOK",
        preOrderNote: "Sản phẩm này là hàng đặt trước. Vui lòng nhắn tin để biết chi tiết giá cọc và ngày phát hành.",
        quantity: "Số lượng:",
        itemsAvailable: "sản phẩm có sẵn",
        addToCartBtn: "THÊM VÀO GIỎ",
        buyNowBtn: "MUA NGAY",
        policyAuth: "Cam kết chính hãng 100%",
        policyAuthDesc: "từ Nhật Bản.",
        policyPack: "Đóng gói cẩn thận",
        policyPackDesc: "bọc chống sốc dày dặn hộp cacton siêu cứng.",
        policyReturn: "Hỗ trợ đổi trả nếu lỗi từ nhà sản xuất trong vòng 7 ngày."
      },
      wishlist: { 
        loginRequired: "Vui lòng đăng nhập...", 
        errLoad: "Không thể tải...", 
        removed: "Đã xóa khỏi danh sách", 
        title: "Danh sách yêu thích của tôi", 
        empty: "Bạn chưa yêu thích sản phẩm nào.", 
        goShopping: "Khám phá ngay",
        deleteBtn: "Xóa" 
      },
      address: {
      title: "Địa chỉ của tôi",
      addNew: "Thêm địa chỉ mới",
      empty: "Bạn chưa có địa chỉ giao hàng nào.",
      defaultBadge: "Mặc định",
      deleteBtn: "Xóa",
      setAsDefaultBtn: "Thiết lập mặc định",
      modalTitle: "Địa chỉ mới",
      nameLabel: "Họ và tên",
      phoneLabel: "Số điện thoại",
      cityLabel: "Tỉnh/Thành phố",
      districtLabel: "Quận/Huyện",
      detailLabel: "Địa chỉ cụ thể",
      cancelBtn: "Hủy",
      saveBtn: "Hoàn thành",
      addSuccess: "Đã thêm địa chỉ mới thành công!",
      addFailed: "Thêm địa chỉ thất bại. Vui lòng thử lại.",
      setDefaultSuccess: "Đã thay đổi địa chỉ mặc định.",
      setDefaultFailed: "Lỗi khi thiết lập địa chỉ mặc định.",
      confirmDelete: "Bạn có chắc chắn muốn xóa địa chỉ này không?",
      deleteSuccess: "Đã xóa địa chỉ thành công.",
      deleteFailed: "Xóa địa chỉ thất bại.",
      errLoad: "Không thể tải danh sách địa chỉ."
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
        manufacturers: "メーカー",
        addresses: "アドレス帳",
        preorderGuide: "事前注文ガイド",
        blogs: "ニュース"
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
        changeAddress: "変更",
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
      },
      profile: {
        title: "マイプロフィール",
        accountInfo: "アカウント情報:",
        emailLabel: "ログインメール",
        emailNote: "メールアドレスは変更できません。",
        fullName: "氏名",
        phone: "電話番号",
        addressTitle: "配送先住所",
        savedAddress: "保存済み:",
        noInfo: "情報なし",
        updateAddress: "新しい住所を更新（リストから選択）:",
        selectProvince: "-- 都道府県を選択 --",
        selectDistrict: "-- 市区町村を選択 --",
        selectWard: "-- 町村を選択 --",
        streetPlaceholder: "番地、建物名などを入力...",
        saveBtn: "変更を保存",
        errLoad: "個人情報を読み込めませんでした！",
        successUpdate: "プロフィールの更新に成功しました！",
        errUpdate: "更新エラー: ",
        sysErr: "システムエラー",
        manageAddress: "アドレスを管理"
      },
      
      product: {
        notFound: "商品が見つかりません！",
        unknownName: "商品",
        addedToCart: "カートに商品を追加しました！",
        viewCart: "カートを見る",
        infoTitle: "商品情報",
        noDesc: "この商品の詳細な説明はまだありません。",
        readMore: "続きを読む ∨",
        collapse: "折りたたむ ∧",
        statusInStock: "在庫あり",
        statusOutOfStock: "在庫切れ",
        statusPreOrder: "予約商品（Pre-order）",
        sku: "商品コード:",
        sold: "販売数:",
        manufacturer: "メーカー:",
        series: "シリーズ（作品）:",
        category: "カテゴリ:",
        updating: "更新中",
        contactPreOrder: "Facebookで予約の連絡をする",
        preOrderNote: "こちらの商品は予約商品となります。予約金や発売日の詳細については、メッセージでお問い合わせください。",
        quantity: "数量:",
        itemsAvailable: "個の在庫あり",
        addToCartBtn: "カートに追加",
        buyNowBtn: "今すぐ購入",
        policyAuth: "100%正規品保証",
        policyAuthDesc: "日本からの直輸入品。",
        policyPack: "丁寧な梱包",
        policyPackDesc: "硬質段ボールと厚手の緩衝材を使用。",
        policyReturn: "初期不良の場合は7日以内の返品・交換をサポートします。"
      },
      wishlist: { "loginRequired": "ログインしてください...", 
        errLoad: "読み込めませんでした", 
        removed: "お気に入りから削除しました", 
        title: "マイウィッシュリスト", 
        empty: "お気に入りの商品はまだありません。", 
        goShopping: "買い物を始める", 
        deleteBtn: "削除" 
      },
      address: {
      title: "マイアドレス",
      addNew: "新しい住所を追加",
      empty: "配送先住所がまだありません。",
      defaultBadge: "既定",
      deleteBtn: "削除",
      setAsDefaultBtn: "既定に設定",
      modalTitle: "新しい住所",
      nameLabel: "氏名",
      phoneLabel: "電話番号",
      cityLabel: "都道府県",
      districtLabel: "市区町村",
      detailLabel: "詳しい住所",
      cancelBtn: "キャンセル",
      saveBtn: "完了",
      addSuccess: "新しい住所を追加しました！",
      addFailed: "住所の追加に失敗しました。もう一度お試しください。",
      setDefaultSuccess: "既定の住所を変更しました。",
      setDefaultFailed: "既定の設定に失敗しました。",
      confirmDelete: "この住所を削除してもよろしいですか？",
      deleteSuccess: "住所を削除しました。",
      deleteFailed: "住所の削除に失敗しました。",
      errLoad: "住所リストを読み込めませんでした。"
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