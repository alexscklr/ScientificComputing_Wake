export interface Turbine {
  id: string;
  name: string;
  lat: number;
  long: number;
  type: TurbineType;
  groundAreaID?: string;
  available: boolean;
  powerWithoutWake?: number;
  powerWithWake?: number;
}

export interface TurbineType {
  name: string;
  ratedPower: number;
  rotorDiameter: number;
  hubHeight: number;
  yawControl: boolean;
  powerCurve: PowerCurvePoint[];
  thrustCoefficientCurve?: ThrustCurvePoint[];
  cutIn: number;
  cutOut: number;
}

export interface PowerCurvePoint {
  windSpeed: number;
  power: number;
}

export interface ThrustCurvePoint {
  windSpeed: number;
  thrust: number;  // optional thrust
}


export function isTurbineType(turbine: unknown): turbine is TurbineType {
  if (typeof turbine !== 'object' || turbine === null) return false;

  return (
    'name' in turbine &&
    typeof turbine.name === 'string' &&
    'ratedPower' in turbine &&
    typeof turbine.ratedPower === 'number' &&
    'rotorDiameter' in turbine &&
    typeof turbine.rotorDiameter === 'number' &&
    'hubHeight' in turbine &&
    typeof turbine.hubHeight === 'number' &&
    'yawControl' in turbine &&
    typeof turbine.yawControl === 'boolean' &&
    'powerCurve' in turbine &&
    Array.isArray(turbine.powerCurve) &&
    turbine.powerCurve.every(
      (point: unknown) =>
        typeof point === 'object' &&
        point !== null &&
        'windSpeed' in point &&
        typeof point.windSpeed === 'number' &&
        'power' in point &&
        typeof point.power === 'number'
    ) &&
    (!('thrustCoefficientCurve' in turbine) ||
      turbine.thrustCoefficientCurve === undefined ||
      (Array.isArray(turbine.thrustCoefficientCurve) &&
        turbine.thrustCoefficientCurve.every(
          (point: unknown) =>
            typeof point === 'object' &&
            point !== null &&
            'windSpeed' in point &&
            typeof point.windSpeed === 'number' &&
            'thrust' in point &&
            typeof point.thrust === 'number'
        ))) &&
    'cutIn' in turbine &&
    typeof turbine.cutIn === 'number' &&
    'cutOut' in turbine &&
    typeof turbine.cutOut === 'number'
  );
}