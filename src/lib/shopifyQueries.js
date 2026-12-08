// ─── Shopify Queries ──────────────────────────────────────────
import client from "./shopify";
import { parseGlobalPrice, parseIsraelPrice } from "./price";

// ─── Helper — parse metafields into a key/value object ────────
function parseMeta(metafields) {
  const meta = {};
  metafields?.forEach((mf) => {
    if (mf) meta[mf.key] = mf.value;
  });
  return meta;
}

// Price rules (shared by display and checkout) live in ./price.js

// ─── Helper — build product object from node + meta ───────────
function buildProduct(node, meta) {
  // ─── Parse all variants with their options, stock, and images ───
  const variants =
    node.variants?.edges?.map(({ node: v }) => ({
      id: v.id,
      title: v.title,
      quantityAvailable: v.quantityAvailable ?? 0,
      price: parseFloat(v.price?.amount || 0),
      selectedOptions: v.selectedOptions || [],
      image: v.image?.url || null,
      imageAlt: v.image?.altText || null,
    })) || [];

  const firstVariant = variants[0];
  const firstVariantId = firstVariant?.id || null;
  const quantityAvailable = firstVariant?.quantityAvailable ?? 0;

  return {
    id: node.id,
    handle: node.handle,
    englishName: node.title,
    hebrewName: meta.hebrewname,
    englishDescription: meta.englishdescription || node.description,
    hebrewDescription: meta.hebrewdescription,
    globalPrice: parseGlobalPrice(meta.globalprice),
    israelPrice: parseIsraelPrice(node.priceRange.minVariantPrice.amount),
    categoryEnglish: meta.subcategoryenglish || meta.productcategory,
    categoryHebrew: meta.subcategoryhebrew || meta.productcategory,
    typeOfItem:
      meta.productcategory?.toLowerCase() === "fashion" ? "fashion" : "art",
    numOfItems: meta.numofitems,
    colorsEnglish:
      meta.colorenglish
        ?.split(",")
        .map((c) => c.trim())
        .filter(Boolean) || [],
    colorsHebrew:
      meta.colorhebrew
        ?.split(",")
        .map((c) => c.trim())
        .filter(Boolean) || [],
    englishSize: meta.size,
    hebrewSize: meta.size,
    englishCondition: meta.englishcondition,
    hebrewCondition: meta.hebrewcondition,
    englishNotice: meta.englishnotice,
    hebrewNotice: meta.hebrewnotice,
    images: node.images.edges.map(({ node }) => node.url),
    brand: meta.brand || node.vendor,
    variantId: firstVariantId,
    variants,
    quantityAvailable,
    inStock:
      meta.instock?.toLowerCase() !== "false" &&
      variants.some((v) => v.quantityAvailable > 0),
  };
}

// ─── Metafield identifiers ────────────────────────────────────
const METAFIELD_IDENTIFIERS = `
  metafields(identifiers: [
    { namespace: "custom", key: "hebrewname" },
    { namespace: "custom", key: "hebrewdescription" },
    { namespace: "custom", key: "englishdescription" },
    { namespace: "custom", key: "globalprice" },
    { namespace: "custom", key: "productcategory" },
    { namespace: "custom", key: "subcategoryenglish" },
    { namespace: "custom", key: "subcategoryhebrew" },
    { namespace: "custom", key: "numofitems" },
    { namespace: "custom", key: "colorenglish" },
    { namespace: "custom", key: "colorhebrew" },
    { namespace: "custom", key: "size" },
    { namespace: "custom", key: "englishcondition" },
    { namespace: "custom", key: "hebrewcondition" },
    { namespace: "custom", key: "englishnotice" },
    { namespace: "custom", key: "hebrewnotice" },
    { namespace: "custom", key: "instock" },
    { namespace: "custom", key: "brand" }
  ]) {
    key
    value
  }
`;

// ─── Variants query ─────────────────────────────────────────────
// Fetches all variants with options (size, color), price, stock, and image
const VARIANTS_QUERY = `
  variants(first: 100) {
    edges {
      node {
        id
        title
        quantityAvailable
        price {
          amount
          currencyCode
        }
        selectedOptions {
          name
          value
        }
        image {
          url
          altText
        }
      }
    }
  }
`;

// ─── Collection IDs ───────────────────────────────────────────
const ART_COLLECTION_ID = "gid://shopify/Collection/508658417698";
const FASHION_COLLECTION_ID = "gid://shopify/Collection/508658450466";

// ─── Helper — fetch products from a collection ────────────────
async function getCollectionProducts(collectionId) {
  let allProducts = [];
  let hasNextPage = true;
  let cursor = null;

  while (hasNextPage) {
    const { data } = await client.request(`{
      collection(id: "${collectionId}") {
        products(first: 50${cursor ? `, after: "${cursor}"` : ""}, sortKey: MANUAL) {
          pageInfo {
            hasNextPage
            endCursor
          }
          edges {
            node {
              id
              handle
              title
              productType
              vendor
              description
              priceRange {
                minVariantPrice {
                  amount
                }
              }
              images(first: 10) {
                edges {
                  node {
                    url
                  }
                }
              }
              ${METAFIELD_IDENTIFIERS}
              ${VARIANTS_QUERY}
            }
          }
        }
      }
    }`);

    const { edges, pageInfo } = data.collection.products;
    edges.forEach(({ node }) => {
      const meta = parseMeta(node.metafields);
      allProducts.push(buildProduct(node, meta));
    });

    hasNextPage = pageInfo.hasNextPage;
    cursor = pageInfo.endCursor;
  }

  return inStockFirst(allProducts);
}

// ─── In-stock items first, keeping the collection's own order ──
// Products arrive in the order set in Shopify (drag and drop in the
// collection). Out-of-stock items move to the end; within each group
// that order is kept, so an out-of-stock item dragged to the top in
// Shopify becomes the first out-of-stock item on the site.
function inStockFirst(products) {
  return [
    ...products.filter((p) => p.inStock),
    ...products.filter((p) => !p.inStock),
  ];
}

// ─── getAllProducts ───────────────────────────────────────────
// Fetches all products from both collections
export const getAllProducts = async () => {
  const [artProducts, fashionProducts] = await Promise.all([
    getCollectionProducts(ART_COLLECTION_ID),
    getCollectionProducts(FASHION_COLLECTION_ID),
  ]);
  return [...artProducts, ...fashionProducts];
};

// ─── getArtProducts ───────────────────────────────────────────
export const getArtProducts = async () => {
  return getCollectionProducts(ART_COLLECTION_ID);
};

// ─── getFashionProducts ───────────────────────────────────────
export const getFashionProducts = async () => {
  return getCollectionProducts(FASHION_COLLECTION_ID);
};

// ─── getProductByHandle ───────────────────────────────────────
export const getProductByHandle = async (handle) => {
  const { data } = await client.request(
    `query productByHandle($handle: String!) {
    productByHandle(handle: $handle) {
      id
      handle
      title
      productType
      vendor
      description
      priceRange {
        minVariantPrice {
          amount
        }
      }
      images(first: 10) {
        edges {
          node {
            url
          }
        }
      }
      ${METAFIELD_IDENTIFIERS}
      ${VARIANTS_QUERY}
    }
  }`,
    { variables: { handle } },
  );

  if (!data.productByHandle) return null;

  const node = data.productByHandle;
  const meta = parseMeta(node.metafields);
  return buildProduct(node, meta);
};

// ─── Shared cart line fields (kept identical everywhere) ──────
const CART_LINE_FIELDS = `
  id
  checkoutUrl
  totalQuantity
  lines(first: 50) {
    edges {
      node {
        id
        quantity
        attributes {
          key
          value
        }
        merchandise {
          ... on ProductVariant {
            id
            title
            product {
              title
              handle
              images(first: 1) {
                edges {
                  node {
                    url
                  }
                }
              }
            }
          }
        }
        cost {
          totalAmount {
            amount
            currencyCode
          }
        }
      }
    }
  }
  cost {
    totalAmount {
      amount
      currencyCode
    }
  }
`;

// ─── Cart Mutations ────────────────────────────────────────────

// ─── Create a new cart with one item ──────────────────────────
export const createCart = async (variantId, quantity = 1, attributes = []) => {
  const { data } = await client.request(
    `
    mutation cartCreate($input: CartInput!) {
      cartCreate(input: $input) {
        cart {
          ${CART_LINE_FIELDS}
        }
        userErrors {
          field
          message
        }
      }
    }
  `,
    {
      variables: {
        input: {
          lines: [{ merchandiseId: variantId, quantity, attributes }],
        },
      },
    },
  );

  return data.cartCreate.cart;
};

// ─── Add a line item to an existing cart ──────────────────────
export const addCartLine = async (
  cartId,
  variantId,
  quantity = 1,
  attributes = [],
) => {
  const { data } = await client.request(
    `
    mutation cartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
      cartLinesAdd(cartId: $cartId, lines: $lines) {
        cart {
          ${CART_LINE_FIELDS}
        }
        userErrors {
          field
          message
        }
      }
    }
  `,
    {
      variables: {
        cartId,
        lines: [{ merchandiseId: variantId, quantity, attributes }],
      },
    },
  );

  return data.cartLinesAdd.cart;
};

// ─── Update line item quantity ─────────────────────────────────
export const updateCartLine = async (cartId, lineId, quantity) => {
  const { data } = await client.request(
    `
    mutation cartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
      cartLinesUpdate(cartId: $cartId, lines: $lines) {
        cart {
          ${CART_LINE_FIELDS}
        }
        userErrors {
          field
          message
        }
      }
    }
  `,
    {
      variables: {
        cartId,
        lines: [{ id: lineId, quantity }],
      },
    },
  );

  return data.cartLinesUpdate.cart;
};

// ─── Remove a line item ────────────────────────────────────────
export const removeCartLine = async (cartId, lineId) => {
  const { data } = await client.request(
    `
    mutation cartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
      cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
        cart {
          ${CART_LINE_FIELDS}
        }
        userErrors {
          field
          message
        }
      }
    }
  `,
    {
      variables: {
        cartId,
        lineIds: [lineId],
      },
    },
  );

  return data.cartLinesRemove.cart;
};

// ─── Fetch existing cart by ID ─────────────────────────────────
export const getCart = async (cartId) => {
  const { data } = await client.request(
    `
    query getCart($cartId: ID!) {
      cart(id: $cartId) {
        ${CART_LINE_FIELDS}
      }
    }
  `,
    {
      variables: { cartId },
    },
  );

  return data.cart;
};

// ─── getProductsForVariants ───────────────────────────────────
// Fetches only the products behind the given variant IDs (used by
// the cart drawer instead of downloading the whole catalog).
export const getProductsForVariants = async (variantIds) => {
  if (!variantIds?.length) return [];
  const { data } = await client.request(
    `query productsForVariants($ids: [ID!]!) {
      nodes(ids: $ids) {
        ... on ProductVariant {
          product {
            id
            handle
            title
            productType
            vendor
            description
            priceRange {
              minVariantPrice {
                amount
              }
            }
            images(first: 1) {
              edges {
                node {
                  url
                }
              }
            }
            ${METAFIELD_IDENTIFIERS}
            ${VARIANTS_QUERY}
          }
        }
      }
    }`,
    { variables: { ids: variantIds } },
  );

  const byId = new Map();
  data.nodes?.forEach((node) => {
    const product = node?.product;
    if (product && !byId.has(product.id)) {
      byId.set(product.id, buildProduct(product, parseMeta(product.metafields)));
    }
  });
  return [...byId.values()];
};

// ─── Checkout pricing ─────────────────────────────────────────
// Returns { [variantId]: { israelPrice, globalPrice, names, inStock } } using the
// same price rules as the storefront display. Used server-side only.
export const getVariantPricing = async (variantIds) => {
  const { data } = await client.request(
    `
    query variantPricing($ids: [ID!]!) {
      nodes(ids: $ids) {
        ... on ProductVariant {
          id
          title
          availableForSale
          quantityAvailable
          product {
            title
            priceRange {
              minVariantPrice {
                amount
              }
            }
            globalprice: metafield(namespace: "custom", key: "globalprice") {
              value
            }
            hebrewname: metafield(namespace: "custom", key: "hebrewname") {
              value
            }
            englishname: metafield(namespace: "custom", key: "englishname") {
              value
            }
          }
        }
      }
    }
  `,
    { variables: { ids: variantIds } },
  );

  const pricing = {};
  data.nodes?.forEach((node) => {
    if (!node?.id || !node.product) return;
    // The shop keeps names in metafields; Title is only the fallback
    const variant = node.title !== "Default Title" ? ` — ${node.title}` : "";
    const { title, hebrewname, englishname } = node.product;
    pricing[node.id] = {
      names: {
        Hebrew: `${hebrewname?.value || title}${variant}`,
        English: `${englishname?.value || title}${variant}`,
      },
      // How many can be bought now (no limit when Shopify doesn't count stock)
      inStock: node.availableForSale ? (node.quantityAvailable ?? Infinity) : 0,
      israelPrice: parseIsraelPrice(node.product.priceRange.minVariantPrice.amount),
      globalPrice: parseGlobalPrice(node.product.globalprice?.value),
    };
  });
  return pricing;
};

// ─── Customer Mutations ────────────────────────────────────────

// ─── Register ─────────────────────────────────────────────────
export const customerCreate = async ({
  firstName,
  lastName,
  email,
  password,
}) => {
  const { data } = await client.request(
    `
    mutation customerCreate($input: CustomerCreateInput!) {
      customerCreate(input: $input) {
        customer {
          id
          firstName
          lastName
          email
        }
        customerUserErrors {
          code
          field
          message
        }
      }
    }
  `,
    {
      variables: {
        input: { firstName, lastName, email, password },
      },
    },
  );

  return data.customerCreate;
};

// ─── Login ────────────────────────────────────────────────────
export const customerAccessTokenCreate = async ({ email, password }) => {
  const { data } = await client.request(
    `
    mutation customerAccessTokenCreate($input: CustomerAccessTokenCreateInput!) {
      customerAccessTokenCreate(input: $input) {
        customerAccessToken {
          accessToken
          expiresAt
        }
        customerUserErrors {
          code
          field
          message
        }
      }
    }
  `,
    {
      variables: {
        input: { email, password },
      },
    },
  );

  return data.customerAccessTokenCreate;
};

// ─── Logout ───────────────────────────────────────────────────
export const customerAccessTokenDelete = async (accessToken) => {
  const { data } = await client.request(
    `
    mutation customerAccessTokenDelete($customerAccessToken: String!) {
      customerAccessTokenDelete(customerAccessToken: $customerAccessToken) {
        deletedAccessToken
        userErrors {
          field
          message
        }
      }
    }
  `,
    {
      variables: { customerAccessToken: accessToken },
    },
  );

  return data.customerAccessTokenDelete;
};

// ─── Get Customer ─────────────────────────────────────────────
export const getCustomer = async (accessToken) => {
  const { data } = await client.request(
    `
    query getCustomer($customerAccessToken: String!) {
      customer(customerAccessToken: $customerAccessToken) {
        id
        firstName
        lastName
        email
        phone
        createdAt
        defaultAddress {
          firstName
          lastName
          address1
          address2
          city
          provinceCode
          zip
          countryCodeV2
          phone
        }
        orders(first: 10, sortKey: PROCESSED_AT, reverse: true) {
          edges {
            node {
              id
              orderNumber
              processedAt
              financialStatus
              fulfillmentStatus
              currentTotalPrice {
                amount
                currencyCode
              }
              customAttributes {
                key
                value
              }
              lineItems(first: 5) {
                edges {
                  node {
                    title
                    quantity
                  }
                }
              }
            }
          }
        }
      }
    }
  `,
    {
      variables: { customerAccessToken: accessToken },
    },
  );

  return data.customer;
};

// ─── Recover Password ─────────────────────────────────────────
// Sends a password reset email to the customer
export const customerRecover = async (email) => {
  const { data } = await client.request(
    `
    mutation customerRecover($email: String!) {
      customerRecover(email: $email) {
        customerUserErrors {
          code
          field
          message
        }
      }
    }
  `,
    {
      variables: { email },
    },
  );

  return data.customerRecover;
};

// ─── Reset Password By URL ────────────────────────────────────
// Resets the customer's password using the reset URL from the email
export const customerResetByUrl = async (resetUrl, password) => {
  const { data } = await client.request(
    `
    mutation customerResetByUrl($resetUrl: URL!, $password: String!) {
      customerResetByUrl(resetUrl: $resetUrl, password: $password) {
        customer {
          id
          email
        }
        customerAccessToken {
          accessToken
          expiresAt
        }
        customerUserErrors {
          code
          field
          message
        }
      }
    }
  `,
    {
      variables: { resetUrl, password },
    },
  );

  return data.customerResetByUrl;
};

// ─── Update Customer ──────────────────────────────────────────
// Updates customer email and/or password
export const customerUpdate = async (accessToken, { email, password }) => {
  const { data } = await client.request(
    `
    mutation customerUpdate($customerAccessToken: String!, $customer: CustomerUpdateInput!) {
      customerUpdate(customerAccessToken: $customerAccessToken, customer: $customer) {
        customer {
          id
          email
          firstName
          lastName
        }
        customerAccessToken {
          accessToken
          expiresAt
        }
        customerUserErrors {
          code
          field
          message
        }
      }
    }
  `,
    {
      variables: {
        customerAccessToken: accessToken,
        customer: { email, password },
      },
    },
  );

  return data.customerUpdate;
};
