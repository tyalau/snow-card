export type Resort = {
  id: string
  nameEn: string
  nameJp: string
  prefecture: string
  lat: number
  lon: number
  /** The point the model uses, in metres. Mid-mountain, so depths are comparable between resorts. */
  elevationM: number
}

/** The candidates, in the order that is the last tie-break in the ranking (spec section 9). Elevations are the middle of each resort's published base and top heights (sources differ a little). Coordinates are the ski area's position in OpenStreetMap, to within a few km. */
export const RESORTS: readonly Resort[] = [
  {
    id: 'niseko',
    nameEn: 'Niseko Grand Hirafu',
    nameJp: 'ニセコグラン・ヒラフ',
    prefecture: 'Hokkaido',
    lat: 42.8625,
    lon: 140.7003,
    elevationM: 730,
  },
  { id: 'rusutsu', nameEn: 'Rusutsu', nameJp: 'ルスツ', prefecture: 'Hokkaido', lat: 42.744, lon: 140.897, elevationM: 700 },
  { id: 'kiroro', nameEn: 'Kiroro', nameJp: 'キロロ', prefecture: 'Hokkaido', lat: 43.077, lon: 140.976, elevationM: 850 },
  { id: 'furano', nameEn: 'Furano', nameJp: '富良野', prefecture: 'Hokkaido', lat: 43.3265, lon: 142.364, elevationM: 660 },
  { id: 'sahoro', nameEn: 'Sahoro', nameJp: 'サホロ', prefecture: 'Hokkaido', lat: 43.1668, lon: 142.8137, elevationM: 720 },
  { id: 'appi', nameEn: 'Appi Kogen', nameJp: '安比高原', prefecture: 'Iwate', lat: 39.995, lon: 140.965, elevationM: 970 },
  { id: 'zao', nameEn: 'Zao Onsen', nameJp: '蔵王温泉', prefecture: 'Yamagata', lat: 38.1667, lon: 140.4333, elevationM: 1220 },
  {
    id: 'nekoma',
    nameEn: 'Nekoma Mountain',
    nameJp: 'ネコマ マウンテン',
    prefecture: 'Fukushima',
    lat: 37.6052,
    lon: 140.043,
    elevationM: 1020,
  },
  {
    id: 'myoko',
    nameEn: 'Myoko Akakura',
    nameJp: '妙高赤倉',
    prefecture: 'Niigata',
    lat: 36.8683,
    lon: 138.1767,
    elevationM: 1090,
  },
  { id: 'naeba', nameEn: 'Naeba', nameJp: '苗場', prefecture: 'Niigata', lat: 36.795, lon: 138.7788, elevationM: 1350 },
  {
    id: 'gala',
    nameEn: 'GALA Yuzawa',
    nameJp: 'ガーラ湯沢',
    prefecture: 'Niigata',
    lat: 36.9437,
    lon: 138.8043,
    elevationM: 770,
  },
  {
    id: 'ishiuchi',
    nameEn: 'Ishiuchi Maruyama',
    nameJp: '石打丸山',
    prefecture: 'Niigata',
    lat: 36.9706,
    lon: 138.7921,
    elevationM: 590,
  },
  {
    id: 'hakuba',
    nameEn: 'Hakuba Happo-one',
    nameJp: '白馬八方尾根',
    prefecture: 'Nagano',
    lat: 36.6975,
    lon: 137.8316,
    elevationM: 1300,
  },
  { id: 'nozawa', nameEn: 'Nozawa Onsen', nameJp: '野沢温泉', prefecture: 'Nagano', lat: 36.9206, lon: 138.44, elevationM: 1110 },
  { id: 'shiga', nameEn: 'Shiga Kogen', nameJp: '志賀高原', prefecture: 'Nagano', lat: 36.735, lon: 138.512, elevationM: 1820 },
  {
    id: 'marunuma',
    nameEn: 'Marunuma Kogen',
    nameJp: '丸沼高原',
    prefecture: 'Gunma',
    lat: 36.8115,
    lon: 139.3464,
    elevationM: 1700,
  },
]
