import { FC } from "react";
import { Link } from "react-router-dom";
import { Stack, Text } from "smarthr-ui";
import { resolveImageUrl } from "../../api/client";
import { decodeEscaped, formatDateTime, formatPrice } from "../../utils/format";
import type { Sale } from "../../types/activity";

type Props = {
  sales: Sale[];
};

/** 出品者向け: 売れた商品の一覧(購入者・配送先付き)。前回の確認後に売れたものには「新着」を付ける */
export const SalesList: FC<Props> = ({ sales }) => {
  if (sales.length === 0) {
    return <Text color="TEXT_GREY">まだ売れた商品はありません。</Text>;
  }
  return (
    <Stack gap={1}>
      {sales.map((sale) => (
        <article key={sale.purchase_id} className="sale-item">
          {sale.image_url ? (
            <img className="sale-item__image" src={resolveImageUrl(sale.image_url)} alt="" />
          ) : (
            <div className="sale-item__image" />
          )}
          <div className="sale-item__body">
            <Text weight="bold">
              <Link to={`/products/${sale.product_id}`}>{decodeEscaped(sale.product_title)}</Link>
              {sale.is_new && <span className="new-label">新着</span>}
            </Text>
            <Text size="S">{formatPrice(sale.price)}</Text>
            <Text size="S" color="TEXT_GREY">
              購入者: {decodeEscaped(sale.buyer_name)}
              {sale.buyer_deleted && "（退会済み）"} / {formatDateTime(sale.purchased_at)}
            </Text>
            <Text size="S">配送先: {decodeEscaped(sale.shipping_address)}</Text>
            {!sale.buyer_deleted && (
              <Text size="S">
                <Link to={`/messages/${sale.buyer_id}?product=${sale.product_id}`}>購入者にメッセージ</Link>
              </Text>
            )}
          </div>
        </article>
      ))}
    </Stack>
  );
};

export default SalesList;
