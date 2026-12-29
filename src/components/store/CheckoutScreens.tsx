import React, { useEffect, useMemo, useState } from 'react';
import { Check, Heart, Minus, Plus, X } from 'lucide-react';
import {
  Address,
  CartItem,
  Category,
  Order,
  PaymentMethod,
  Product,
  StoreSettings,
} from '../../types';
import {
  DELIVERY_FEE,
  formatMoney,
  formatMoneyShort,
} from '../../data/seed';
import { BackLink, KhqrQrSvg, MediaSlot } from '../ui/KramaPrimitives';
import { useI18n } from '../../i18n/I18nContext';

/* ============================================================================
 * 1. SHOPPING CART (PDF2 Page 8)
 * ========================================================================== */
export function CartScreen({
  cart,
  promoCode,
  discount,
  onApplyPromo,
  onUpdateQty,
  onRemoveItem,
  onProceedCheckout,
  onContinueShopping,
  onBack,
}: {
  cart: CartItem[];
  promoCode: string;
  discount: number;
  onApplyPromo: (code: string) => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
  onProceedCheckout: () => void;
  onContinueShopping: () => void;
  onBack: () => void;
}) {
  const { t, trColor, trProductName } = useI18n();
  const [promoInput, setPromoInput] = useState(promoCode);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = cart.length > 0 ? DELIVERY_FEE : 0;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
      <div className="flex-1 px-5 pt-3 pb-8 space-y-4">
        <BackLink onClick={onBack} />
        <h1 className="text-[26px] font-extrabold text-[#1A1A1A] -mt-1 tabular-nums">
          {t('កន្ត្រកទំនិញ', 'Shopping Bag')} ({cart.reduce((s, i) => s + i.quantity, 0)})
        </h1>

        {cart.length === 0 ? (
          <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-10 text-center space-y-4">
            <p className="text-[15px] text-[#666666]">
              {t('កន្ត្រកទំនិញរបស់អ្នកទទេ។', 'Your bag is empty.')}
            </p>
            <button
              type="button"
              onClick={onContinueShopping}
              className="h-[46px] px-7 rounded-full bg-krama-charcoal text-white text-[14px] font-bold hover:bg-krama-charcoal-hover cursor-pointer"
            >
              {t('បន្តទិញទំនិញ', 'Continue Shopping')}
            </button>
          </div>
        ) : (
          <>
            <div className="space-y-3.5">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="rounded-[24px] bg-white border border-[#E5E5E5] p-4 flex items-center gap-3.5"
                >
                  <MediaSlot
                    imageUrl={item.imageUrl}
                    alt={trProductName(item.name)}
                    className="w-[82px] h-[102px] rounded-[18px] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h2 className="text-[16px] font-extrabold text-[#1A1A1A] truncate">
                      {trProductName(item.name)}
                    </h2>
                    <p className="mt-0.5 text-[13px] text-[#666666]">
                      {t('ទំហំ', 'Size')} {item.size} · {trColor(item.colorName)}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-[17px] font-extrabold text-[#1A1A1A] tabular-nums font-sans">
                        {formatMoney(item.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        className="text-[13px] text-[#444444] underline hover:text-krama-crimson cursor-pointer"
                      >
                        {t('លុប', 'Remove')}
                      </button>
                    </div>
                    <div className="mt-3 flex items-center gap-3.5">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, -1)}
                        className="w-[38px] h-[38px] rounded-full border border-krama-charcoal/60 flex items-center justify-center text-[#1A1A1A] hover:bg-[#F2F2F2] active:scale-95 transition-all cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="min-w-[18px] text-center text-[15px] font-semibold tabular-nums font-sans">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, 1)}
                        className="w-[38px] h-[38px] rounded-full border border-krama-charcoal/60 flex items-center justify-center text-[#1A1A1A] hover:bg-[#F2F2F2] active:scale-95 transition-all cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Promo Code Row */}
            <div className="flex items-center gap-2.5 pt-1">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder={t('លេខកូដបញ្ចុះតម្លៃ (KRAMA10)', 'Promo code (KRAMA10)')}
                className="flex-1 min-w-0 h-[48px] px-5 rounded-full bg-white border border-[#D4D4D4] text-[14px] text-[#1A1A1A] placeholder:text-[#888888] focus:outline-none focus:border-krama-charcoal"
              />
              <button
                type="button"
                onClick={() => onApplyPromo(promoInput)}
                className="min-w-[60px] px-4 h-[48px] rounded-full bg-white border border-[#2A2A2A]/70 text-[14px] font-bold text-[#1A1A1A] hover:bg-[#F2F2F2] active:scale-95 transition-all cursor-pointer shrink-0"
              >
                {t('ប្រើ', 'Apply')}
              </button>
            </div>

            {/* Summary Card */}
            <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-5 space-y-2.5 text-[14px]">
              <div className="flex items-center justify-between text-[#444444]">
                <span>{t('តម្លៃទំនិញ', 'Subtotal')}</span>
                <span className="tabular-nums font-sans">{formatMoney(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex items-center justify-between text-krama-crimson">
                  <span>
                    {t('បញ្ចុះតម្លៃ', 'Discount')} ({promoCode})
                  </span>
                  <span className="tabular-nums font-sans">-{formatMoney(discount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-[#444444]">
                <span>{t('ថ្លៃដឹក', 'Delivery')}</span>
                <span className="tabular-nums font-sans">{formatMoney(deliveryFee)}</span>
              </div>
              <div className="pt-1 flex items-center justify-between text-[17px] font-extrabold text-[#1A1A1A]">
                <span>{t('សរុប', 'Total')}</span>
                <span className="tabular-nums font-sans">{formatMoney(total)}</span>
              </div>
            </div>
          </>
        )}
      </div>

      {cart.length > 0 && (
        <div className="sticky bottom-0 z-30 bg-[#F9F9F9]/95 backdrop-blur-sm px-5 pt-3 pb-6 space-y-3">
          <button
            type="button"
            onClick={onProceedCheckout}
            className="w-full h-[54px] rounded-full bg-krama-charcoal text-white text-[15px] font-bold hover:bg-krama-charcoal-hover active:scale-[0.98] transition-all cursor-pointer"
          >
            {t('បង់ប្រាក់តាម Bakong KHQR', 'Pay with Bakong KHQR')}
          </button>
          <div className="text-center">
            <button
              type="button"
              onClick={onContinueShopping}
              className="text-[14px] text-[#333333] underline hover:text-[#1A1A1A] cursor-pointer"
            >
              {t('បន្តទិញទំនិញ', 'Continue Shopping')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 2. WISHLIST (PDF2 Page 9)
 * ========================================================================== */
export function WishlistScreen({
  products,
  wishlistIds,
  categories,
  onToggleWishlist,
  onOpenProduct,
  onAddToCart,
  onBack,
}: {
  products: Product[];
  wishlistIds: string[];
  categories: Category[];
  onToggleWishlist: (id: string) => void;
  onOpenProduct: (id: string) => void;
  onAddToCart: (product: Product) => void;
  onBack: () => void;
}) {
  const { t, trProductName } = useI18n();
  const [filter, setFilter] = useState<'all' | 'hoodie' | 'pullover'>('all');

  const likedProducts = useMemo(() => {
    let list = products.filter((p) => wishlistIds.includes(p.id));
    if (filter === 'hoodie') {
      list = list.filter((p) =>
        p.name.toLowerCase().includes('hoodie') || p.categoryId === 'hoodie'
      );
    }
    if (filter === 'pullover') {
      list = list.filter((p) => p.name.toLowerCase().includes('pullover'));
    }
    return list;
  }, [products, wishlistIds, filter]);

  // Suppress unused variable while keeping category list accessible
  void categories;

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
      <div className="flex-1 px-5 pt-3 pb-10 space-y-4">
        <BackLink onClick={onBack} />
        <h1 className="text-[26px] font-extrabold text-[#1A1A1A] -mt-1 tabular-nums">
          {t('ចូលចិត្ត', 'Saved')} ({wishlistIds.length})
        </h1>

        <div className="flex items-center gap-2.5">
          {(
            [
              { id: 'all', label: t('ទាំងអស់', 'All') },
              { id: 'hoodie', label: 'Hoodie' },
              { id: 'pullover', label: 'Pullover' },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`h-[44px] px-5 rounded-full text-[13px] font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-krama-charcoal text-white'
                    : 'bg-white text-[#2A2A2A] border border-[#2A2A2A]/50 hover:border-[#2A2A2A]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {likedProducts.length === 0 ? (
          <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-10 text-center text-[14px] text-[#767676]">
            {t('មិនមានទំនិញក្នុងបញ្ជីចូលចិត្តទេ។', 'No saved items yet.')}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3.5">
            {likedProducts.map((p) => (
              <div
                key={p.id}
                className="rounded-[24px] bg-white border border-[#E5E5E5] p-3 flex flex-col"
              >
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(p.id)}
                    className="w-full cursor-pointer"
                  >
                    <MediaSlot
                      imageUrl={p.imageUrl}
                      alt={trProductName(p.name)}
                      className="w-full h-[132px] rounded-[18px]"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(p.id)}
                    aria-label="Remove from wishlist"
                    className="absolute top-2.5 right-2.5 w-[34px] h-[34px] rounded-full bg-white flex items-center justify-center shadow-sm active:scale-90 transition-transform cursor-pointer"
                  >
                    <Heart className="w-4 h-4 fill-krama-crimson text-krama-crimson" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenProduct(p.id)}
                  className="mt-3 text-left cursor-pointer"
                >
                  <h2 className="text-[14px] font-bold text-[#1A1A1A] truncate">
                    {trProductName(p.name)}
                  </h2>
                  <p className="mt-0.5 text-[13px] text-[#555555] tabular-nums font-sans">
                    {formatMoneyShort(p.price)}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onAddToCart(p)}
                  className="mt-3 h-[42px] rounded-full bg-krama-charcoal text-white text-[13px] font-semibold hover:bg-krama-charcoal-hover active:scale-[0.98] transition-all cursor-pointer"
                >
                  {t('ដាក់ក្នុងកន្ត្រក', 'Add to Bag')}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. CHECKOUT REVIEW (PDF1 Page 2)
 * ========================================================================== */
export function CheckoutReviewScreen({
  cart,
  discount,
  addresses,
  selectedAddressId,
  paymentMethod,
  onChangeAddress,
  onTogglePaymentMethod,
  onConfirmOrder,
  onBack,
}: {
  cart: CartItem[];
  discount: number;
  addresses: Address[];
  selectedAddressId: string;
  paymentMethod: PaymentMethod;
  onChangeAddress: () => void;
  onTogglePaymentMethod: (method: PaymentMethod) => void;
  onConfirmOrder: (total: number) => void;
  onBack: () => void;
}) {
  const { t, trColor, trPlaceholder, trProductName } = useI18n();
  const address =
    addresses.find((a) => a.id === selectedAddressId) ||
    addresses.find((a) => a.isDefault) ||
    addresses[0];

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = DELIVERY_FEE;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
      <div className="flex-1 px-5 pt-3 pb-28 space-y-4">
        <BackLink onClick={onBack} />
        <h1 className="text-[26px] font-extrabold text-[#1A1A1A] -mt-1">
          {t('ពិនិត្យការបញ្ជាទិញ', 'Review Order')}
        </h1>

        {/* Shipping Address Card */}
        <div className="rounded-[22px] bg-white border border-[#E5E5E5] p-5">
          <div className="flex items-start justify-between gap-3">
            {address ? (
              <div className="space-y-1.5 min-w-0">
                <p className="text-[14px] font-bold text-[#1A1A1A]">
                  {t('អាសយដ្ឋានដឹក', 'Shipping Address')} · {trPlaceholder(address.label || 'ផ្ទះ')}
                </p>
                <p className="text-[14px] text-[#4A4A4A]">
                  {trPlaceholder(address.receiverName || '')} · {trPlaceholder(address.phone || '')}
                </p>
                <p className="text-[14px] text-[#4A4A4A]">
                  {trPlaceholder(address.fullAddress || '')}
                </p>
              </div>
            ) : (
              <div className="space-y-1 min-w-0">
                <p className="text-[14px] font-bold text-[#1A1A1A]">
                  {t('អាសយដ្ឋានដឹក', 'Shipping Address')}
                </p>
                <p className="text-[13px] text-[#666666]">
                  {t('សូមបន្ថែមអាសយដ្ឋានដឹកជញ្ជូនរបស់អ្នក', 'Please add your shipping address')}
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={onChangeAddress}
              className="text-[14px] font-semibold text-[#1A1A1A] underline shrink-0 cursor-pointer"
            >
              {address ? t('ប្តូរ', 'Change') : t('បន្ថែម', 'Add')}
            </button>
          </div>
        </div>

        {/* Items Summary Card */}
        <div className="rounded-[22px] bg-white border border-[#E5E5E5] p-5 space-y-4">
          {cart.map((item) => (
            <div key={item.id} className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[15px] font-extrabold text-[#1A1A1A] truncate">
                  {trProductName(item.name)}
                </p>
                <p className="mt-0.5 text-[13px] text-[#666666]">
                  {t('ទំហំ', 'Size')} {item.size} · {trColor(item.colorName)} · ×{item.quantity}
                </p>
              </div>
              <span className="text-[15px] font-extrabold text-[#1A1A1A] tabular-nums font-sans shrink-0">
                {formatMoney(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        {/* Payment Method Selector Card (Bold outline matching PDF1 Page 2) */}
        <button
          type="button"
          onClick={() =>
            onTogglePaymentMethod(paymentMethod === 'KHQR' ? 'COD' : 'KHQR')
          }
          className="w-full rounded-[20px] bg-white border-[2px] border-[#2A2A2A] px-5 py-4 flex items-center justify-between text-left active:scale-[0.99] transition-all cursor-pointer"
        >
          <span className="text-[15px] font-extrabold text-[#1A1A1A]">
            {t('វិធីបង់ប្រាក់', 'Payment Method')}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#2A2A2A]">
            <span>
              {paymentMethod === 'KHQR'
                ? 'Bakong KHQR'
                : t('បង់ពេលទទួល', 'Cash on Delivery')}
            </span>
            <Check className="w-4 h-4 stroke-[2.5]" />
          </span>
        </button>

        {/* Totals Breakdown Card */}
        <div className="rounded-[22px] bg-white border border-[#E5E5E5] p-5 space-y-2.5 text-[14px]">
          <div className="flex items-center justify-between text-[#444444]">
            <span>{t('តម្លៃទំនិញ', 'Subtotal')}</span>
            <span className="tabular-nums font-sans">{formatMoney(subtotal)}</span>
          </div>
          {discount > 0 && (
            <div className="flex items-center justify-between text-krama-crimson">
              <span>{t('បញ្ចុះតម្លៃ', 'Discount')}</span>
              <span className="tabular-nums font-sans">-{formatMoney(discount)}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-[#444444]">
            <span>{t('ថ្លៃដឹក', 'Delivery')}</span>
            <span className="tabular-nums font-sans">{formatMoney(deliveryFee)}</span>
          </div>
          <div className="pt-1 flex items-center justify-between text-[17px] font-extrabold text-[#1A1A1A]">
            <span>{t('សរុប', 'Total')}</span>
            <span className="tabular-nums font-sans">{formatMoney(total)}</span>
          </div>
        </div>
      </div>

      {/* Bottom Sticky Confirm CTA */}
      <div className="sticky bottom-0 z-30 bg-[#F9F9F9]/95 backdrop-blur-sm px-5 py-5">
        <button
          type="button"
          onClick={() => onConfirmOrder(total)}
          className="w-full h-[56px] rounded-full bg-krama-charcoal text-white text-[16px] font-bold hover:bg-krama-charcoal-hover active:scale-[0.98] transition-all cursor-pointer tabular-nums"
        >
          {t('បញ្ជាក់ ហើយបង់', 'Confirm & Pay')} {formatMoney(total)}
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. KHQR PAYMENT SCREEN (Active PDF2 Page 6 + Expired PDF1 Page 5)
 * ========================================================================== */
export function KhqrPaymentScreen({
  order,
  settings,
  initialExpired = false,
  onSaveQr,
  onPaymentSuccess,
  onPaymentFailed,
  onBack,
}: {
  order: Order;
  settings: StoreSettings;
  initialExpired?: boolean;
  onSaveQr: () => void;
  onPaymentSuccess: (orderId: string) => void;
  onPaymentFailed: () => void;
  onBack: () => void;
}) {
  const { t, trProductName } = useI18n();
  const [secondsLeft, setSecondsLeft] = useState(initialExpired ? 0 : 299); // 04:59

  useEffect(() => {
    setSecondsLeft(initialExpired ? 0 : 299);
  }, [order.id, initialExpired]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const expired = secondsLeft <= 0;
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const summaryLabel =
    order.items.length === 1
      ? `${trProductName(order.items[0].name)} + ${t('ថ្លៃដឹក', 'Delivery')}`
      : `${order.items.length} ${t('មុខ', 'items')} + ${t('ថ្លៃដឹក', 'Delivery')}`;

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9]">
      <div className="flex-1 px-5 pt-3 pb-24 flex flex-col">
        <BackLink onClick={onBack} />
        <h1 className="text-[26px] font-extrabold text-[#1A1A1A] -mt-1 mb-4">
          {t('បង់ប្រាក់', 'Payment')}
        </h1>

        {/* KHQR Card */}
        <div className="rounded-[26px] bg-white border border-[#E5E5E5] overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
          <div className="bg-[#C8102E] h-[54px] flex items-center justify-center">
            <span className="text-white text-[20px] font-extrabold tracking-wider font-sans">
              KHQR
            </span>
          </div>
          <div className="px-6 py-6 flex flex-col items-center">
            <p className="text-[13px] font-semibold tracking-wider text-[#2A2A2A] font-sans uppercase">
              {settings.khqrMerchantName}
            </p>
            <p className="mt-2 text-[32px] font-extrabold text-[#1A1A1A] tabular-nums font-sans leading-tight">
              {formatMoney(order.total)}
            </p>

            {/* QR Frame */}
            {expired ? (
              <div className="mt-5 w-[212px] h-[212px] border-[2px] border-dashed border-[#8E8E8E] bg-[#E8E8E8] flex items-center justify-center">
                <span className="text-[15px] font-bold text-[#2A2A2A]">
                  {t('QR ផុតកំណត់', 'QR Expired')}
                </span>
              </div>
            ) : (
              <div className="mt-5 w-[212px] h-[212px] border-[2px] border-dashed border-[#7A7A7A] bg-white flex items-center justify-center p-2.5 overflow-hidden">
                {settings.khqrQrUrl ? (
                  <img
                    src={settings.khqrQrUrl}
                    alt={`${settings.khqrMerchantName} KHQR`}
                    className="w-full h-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <KhqrQrSvg seed={order.id} />
                )}
              </div>
            )}

            <p className="mt-4 text-[13px] text-[#555555]">
              {expired
                ? t('សូមកុំស្កេន QR ចាស់', 'Please do not scan the expired QR')
                : t('ស្កេនដោយ Bakong ឬ App ធនាគារ', 'Scan with Bakong or any Bank App')}
            </p>
          </div>
        </div>

        {/* Countdown Status Line */}
        <p className="mt-5 text-center text-[14px] text-[#333333] tabular-nums">
          {expired
            ? t('អស់ពេលរង់ចាំ 00:00', 'Session expired 00:00')
            : `${t('រង់ចាំការបង់ប្រាក់...', 'Waiting for payment...')} ${mins}:${secs}`}
        </p>

        {/* Active Item Summary Line */}
        {!expired && (
          <div className="mt-5 flex items-center justify-between text-[14px] px-1">
            <span className="text-[#333333] truncate pr-3">{summaryLabel}</span>
            <span className="font-extrabold text-[#1A1A1A] tabular-nums font-sans shrink-0">
              {formatMoney(order.total)}
            </span>
          </div>
        )}

        {/* Interactive Demo Controls (quiet inline links to test Success / Failed / Expired outcomes) */}
        <div className="mt-7 flex items-center justify-center gap-4 text-[12px] text-[#767676]">
          <button
            type="button"
            onClick={() => onPaymentSuccess(order.id)}
            className="underline hover:text-[#1A1A1A] cursor-pointer"
          >
            {t('សាកល្បងជោគជ័យ', 'Demo Success')}
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onPaymentFailed}
            className="underline hover:text-krama-crimson cursor-pointer"
          >
            {t('សាកល្បងបរាជ័យ', 'Demo Failed')}
          </button>
          {!expired && (
            <>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setSecondsLeft(0)}
                className="underline hover:text-[#1A1A1A] cursor-pointer"
              >
                {t('ផុតកំណត់', 'Expire')}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Bottom Primary Pill */}
      <div className="sticky bottom-0 z-30 bg-[#F9F9F9]/95 backdrop-blur-sm px-5 py-5">
        {expired ? (
          <button
            type="button"
            onClick={() => setSecondsLeft(299)}
            className="w-full h-[54px] rounded-full bg-krama-charcoal text-white text-[15px] font-bold hover:bg-krama-charcoal-hover active:scale-[0.98] transition-all cursor-pointer"
          >
            {t('បង្កើត QR ថ្មី', 'Generate New QR')}
          </button>
        ) : (
          <button
            type="button"
            onClick={onSaveQr}
            className="w-full h-[54px] rounded-full bg-krama-charcoal text-white text-[15px] font-bold hover:bg-krama-charcoal-hover active:scale-[0.98] transition-all cursor-pointer"
          >
            {t('រក្សាទុក QR', 'Save QR')}
          </button>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. PAYMENT SUCCESS (PDF1 Page 3)
 * ========================================================================== */
export function PaymentSuccessScreen({
  order,
  onTrackOrder,
  onContinueShopping,
}: {
  order: Order;
  onTrackOrder: (orderId: string) => void;
  onContinueShopping: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F9F9F9] px-5 pt-28 pb-10">
      <div className="flex flex-col items-center text-center">
        <div className="w-[96px] h-[96px] rounded-full bg-krama-charcoal text-white flex items-center justify-center shadow-sm">
          <Check className="w-10 h-10 stroke-[2.2]" />
        </div>
        <h1 className="mt-7 text-[22px] font-extrabold text-[#1A1A1A]">
          {t('បង់ប្រាក់ជោគជ័យ', 'Payment Successful')}
        </h1>
        <p className="mt-2.5 text-[30px] font-extrabold text-[#1A1A1A] tabular-nums font-sans">
          {formatMoney(order.total)}
        </p>
        <p className="mt-3 text-[13px] text-[#555555]">
          {t('ការបញ្ជាទិញ', 'Order')} #{order.id} · {t('បង់តាម', 'Paid via')}{' '}
          {order.paymentMethod === 'KHQR'
            ? 'Bakong KHQR'
            : t('បង់ពេលទទួល', 'Cash on Delivery')}
        </p>

        <div className="mt-7 w-full rounded-[22px] bg-white border border-[#E5E5E5] px-5 py-5 text-[14px] leading-relaxed text-[#2A2A2A]">
          {t(
            'ហាងនឹងរៀបចំទំនិញរបស់អ្នក។ អ្នកអាចតាមដានការដឹកបានក្នុង «ការបញ្ជាទិញរបស់ខ្ញុំ»។',
            'We are preparing your items. You can track delivery anytime under My Orders.'
          )}
        </div>
      </div>

      <div className="space-y-4">
        <button
          type="button"
          onClick={() => onTrackOrder(order.id)}
          className="w-full h-[54px] rounded-full bg-krama-charcoal text-white text-[15px] font-bold hover:bg-krama-charcoal-hover active:scale-[0.98] transition-all cursor-pointer"
        >
          {t('តាមដានការដឹក', 'Track Delivery')}
        </button>
        <div className="text-center">
          <button
            type="button"
            onClick={onContinueShopping}
            className="text-[14px] text-[#333333] underline hover:text-[#1A1A1A] cursor-pointer"
          >
            {t('បន្តទិញទំនិញ', 'Continue Shopping')}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. PAYMENT FAILED (PDF1 Page 4)
 * ========================================================================== */
export function PaymentFailedScreen({
  amount,
  onRetry,
  onContactStore,
}: {
  amount: number;
  onRetry: () => void;
  onContactStore: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F9F9F9] px-5 pt-28 pb-10">
      <div className="flex flex-col items-center text-center">
        <div className="w-[96px] h-[96px] rounded-full bg-krama-crimson text-white flex items-center justify-center shadow-sm">
          <X className="w-10 h-10 stroke-[2.2]" />
        </div>
        <h1 className="mt-7 text-[22px] font-extrabold text-[#1A1A1A]">
          {t('បង់ប្រាក់មិនបានសម្រេច', 'Payment Failed')}
        </h1>
        <p className="mt-2.5 text-[30px] font-extrabold text-[#1A1A1A] tabular-nums font-sans">
          {formatMoney(amount)}
        </p>

        <div className="mt-7 w-full rounded-[22px] bg-white border border-[#E5E5E5] px-5 py-5 text-[14px] leading-relaxed text-[#2A2A2A]">
          {t(
            'យើងមិនទាន់ទទួលបានការបញ្ជាក់ការបង់ប្រាក់ទេ។ បើគណនីរបស់អ្នកត្រូវបានកាត់ប្រាក់ហើយ សូមកុំបង់ម្តងទៀត ហើយទាក់ទងហាង។',
            'We have not received payment confirmation yet. If your account was already charged, please do not pay again and contact our store.'
          )}
        </div>
      </div>

      <div className="space-y-3">
        <button
          type="button"
          onClick={onRetry}
          className="w-full h-[54px] rounded-full bg-krama-charcoal text-white text-[15px] font-bold hover:bg-krama-charcoal-hover active:scale-[0.98] transition-all cursor-pointer"
        >
          {t('ព្យាយាមម្តងទៀត', 'Try Again')}
        </button>
        <button
          type="button"
          onClick={onContactStore}
          className="w-full h-[54px] rounded-full bg-white border border-[#2A2A2A] text-[#1A1A1A] text-[15px] font-bold hover:bg-[#F2F2F2] active:scale-[0.98] transition-all cursor-pointer"
        >
          {t('ទាក់ទងហាង', 'Contact Store')}
        </button>
      </div>
    </div>
  );
}
