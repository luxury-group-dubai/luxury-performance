// LXP product galleries, in catalogue order. Each cover and its three hover angles are from one system.
const galleries: Record<string, { model: string; photos: [string, string, string, string] }> = {
  ferrari: { model: 'F8', photos: ['A7402145.jpg?v=1789189673', 'A7402143.jpg?v=1789189673', 'A7402151_aae9c805-650c-4554-ae39-f857c97b5a47.jpg?v=1789189673', 'A7402144.jpg?v=1789189673'] },
  lamborghini: { model: 'Revuelto', photos: ['A7404297.jpg?v=1789189893', 'A7404299.jpg?v=1789189893', 'A7401755.jpg?v=1789189893', 'A7401748.jpg?v=1789189894'] },
  porsche: { model: '911 GT3', photos: ['A7400343.jpg?v=1789189803', 'A7400466.jpg?v=1789189803', 'A7400375.jpg?v=1789189802', 'A7406468_b7a2dab8-70e1-4451-8644-28577de45088.jpg?v=1789189801'] },
  mclaren: { model: 'Artura', photos: ['A7402551.jpg?v=1789189943', 'A7402556.jpg?v=1789189942', 'A7401796.jpg?v=1789189942', 'A7401825.jpg?v=1789189942'] },
  aston_martin: { model: 'DBS', photos: ['A7404820.jpg?v=1789189974', 'A7404816.jpg?v=1789189974', 'A7404794.jpg?v=1789189974', '18A21E41-857D-4DDC-B4EE-4DBF8526C8E2.jpg?v=1789189975'] },
  bmw: { model: 'M5', photos: ['A7401076.jpg?v=1789189682', 'A7401081.jpg?v=1789189682', 'A7407925.jpg?v=1789189680', 'BMW.F9X.M5.M8.VSES.BR.RC_6_Shopify_Custom_Size.jpg?v=1789189681'] },
  mercedes: { model: 'GT', photos: ['A7401938.jpg?v=1789189606', 'A7401934.jpg?v=1789189606', 'A7401936.jpg?v=1789189606', 'A7401933.jpg?v=1789189607'] },
  audi: { model: 'R8', photos: ['A7404850.jpg?v=1789189772', 'A7404845.jpg?v=1789189773', 'A7400244.jpg?v=1789189772', 'A7404842.jpg?v=1789189773'] },
  chevrolet: { model: 'Corvette Z06', photos: ['A7405160.jpg?v=1789189761', 'A7405126.jpg?v=1789189760', 'A7405122.jpg?v=1789189759', 'A7405118.jpg?v=1789189760'] },
  dodge: { model: 'Charger and Challenger', photos: ['A7406722_0406e3fe-31f7-4650-bd6a-215f2c639f6a.jpg?v=1789189881', 'A7406742_e3380538-8ebf-46f2-ac84-57da85c78666.jpg?v=1789189881', 'A7400406-2.jpg?v=1789189880', 'A7400409-2.jpg?v=1789189882'] },
  ford: { model: 'Mustang', photos: ['DSC02509_5534692c-0931-454d-b6cf-f263f0173eed.jpg?v=1789189887', 'A7406580.jpg?v=1789189887', 'A7406603.jpg?v=1789189886', 'A7406609.jpg?v=1789189887'] },
  honda: { model: 'Civic Type R', photos: ['HondaCivicFl5_2_ShopifyCustomSize.jpg?v=1789189812', 'HondaCivicFl5_3_ShopifyCustomSize.jpg?v=1789189813', 'HondaCivicFl5_8_ShopifyCustomSize.jpg?v=1789189813', 'HondaCivicFl5_5_ShopifyCustomSize.jpg?v=1789189813'] },
  lexus: { model: 'RC F', photos: ['A7409108_bd388f32-cb07-4fca-8e4f-932da4a20eae.jpg?v=1789189965', 'A7409086.jpg?v=1789189965', 'A7409088.jpg?v=1789189966', 'A7409095_98f730bb-cdad-4490-a9e8-fb0cbf2fcf99.jpg?v=1789189965'] },
  lotus: { model: 'Emira', photos: ['A7402336.jpg?v=1789189957', 'A7402330.jpg?v=1789189956', 'DSC05684_Shopify_Custom_Size.jpg?v=1789189955', 'DSC05771_Shopify_Custom_Size.jpg?v=1789189956'] },
  maserati: { model: 'MC20', photos: ['A7406034.jpg?v=1789189914', 'A7406052.jpg?v=1789189914', 'A7406033.jpg?v=1789189914', 'A7406036.jpg?v=1789189914'] },
  nissan: { model: 'GT-R', photos: ['A7406443.jpg?v=1789189799', 'A7400872.jpg?v=1789189799', 'A7406448.jpg?v=1789189798', 'A7400911.jpg?v=1789189800'] },
  range_rover: { model: 'Sport', photos: ['A7401490.jpg?v=1789190027', 'A7401485_902315f7-7c1a-47bf-a858-ae98533c5f38.jpg?v=1789190026', 'A7401487.jpg?v=1789190027', 'A7401491.jpg?v=1789190027'] },
  subaru: { model: 'WRX', photos: ['A7409691.jpg?v=1789189877', 'A7409692.jpg?v=1789189877', 'A7409646.jpg?v=1789189877', 'A7409924_1082b9a0-d3e8-42ba-a4ed-a84869aabd73.jpg?v=1789189877'] },
  toyota: { model: 'GR Supra', photos: ['A7405786.jpg?v=1789189869', 'A7405799.jpg?v=1789189869', 'image_3b221d63-8b98-4afa-bb9b-ba5189b6458b.jpg?v=1789189870', 'image_0ed9880d-54c6-4ab7-b9d9-5a8c863a0bad.jpg?v=1789189872'] },
  volkswagen: { model: 'Golf GTI', photos: ['VW.GTI.VSES_5_Shopify_Custom_Size.jpg?v=1789189900', 'VW.GTI.VSES_4_Shopify_Custom_Size.jpg?v=1789189900', 'VW.GTI.VSES_1_Shopify_Custom_Size.jpg?v=1789189900', 'VW.GTI.VSES_3_Shopify_Custom_Size.jpg?v=1789189900'] },
};

export function valvetronicGallery(make: string, name: string) {
  const { model, photos } = galleries[make];
  const subject = name + ' ' + model + ' Valvetronic exhaust';
  return photos.map((file, index) => ({
    image: 'https://cdn.shopify.com/s/files/1/0701/4472/0949/files/' + file,
    label: subject,
    alt: subject + (index ? ', view ' + (index + 1) : ' close-up'),
  }));
}

export const galleryOrder = Object.keys(galleries);
