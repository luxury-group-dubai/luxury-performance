export const jaguarValvedExhaustHandle = 'capristo-jaguar-f-type-valved-exhaust';

export const jaguarExhaustHandles = [
  jaguarValvedExhaustHandle,
  'capristo-jaguar-f-type-electronic-valve-exhaust',
  'capristo-jaguar-f-type-vacuum-valve-exhaust',
];

export const jaguarExhaustSourceHandles = new Set(
  [23, 24, 25, 26, 27, 31, 32, 33, 34, 35].map(suffix => `capristo-02ja028030${suffix}`),
);

export const jaguarDrivetrainLabels = {
  '2wd': '2WD',
  '4wd': '4WD',
} as const;

export const jaguarExhaustApplications = [
  ['f_type_r_2wd', `F-Type R · ${jaguarDrivetrainLabels['2wd']}`],
  ['f_type_r_4wd', `F-Type R · ${jaguarDrivetrainLabels['4wd']}`],
  ['f_type_s_2wd', `F-Type S · ${jaguarDrivetrainLabels['2wd']}`],
  ['f_type_s_4wd', `F-Type S · ${jaguarDrivetrainLabels['4wd']}`],
  ['f_type_s', 'F-Type S · Exhaust only'],
] as const;
