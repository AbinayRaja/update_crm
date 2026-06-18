const devEnv = {
  // baseURL: 'https://test.yourfarm.co.in',
  awsAccessKey: 'AKIAUU2JGAAUIYOPBX5P',
  secretAccessKey: 'jj2e+54dXC00WYNQi/MK3tjcklgwPBzDzFH10GM8',
  awsBucket: 'yourfarm-mobile-app',
};

const prodEnv = {
  // baseURL: 'http://test.yourfarm.co.in:3000',
  // baseURL1: 'https://test.yourfarm.co.in',
  baseURL: 'https://api.yourfarm.co.in',
  baseURL1: 'https://api2.yourfarm.co.in',

  awsAccessKey: 'AKIAUU2JGAAUIYOPBX5P',
  secretAccessKey: 'jj2e+54dXC00WYNQi/MK3tjcklgwPBzDzFH10GM8',
  awsBucket: 'yourfarm-mobile-app',
  awsBucket2: 'yourfarm-backend',
  environment: 'production',
  mediaFolder: 'crm',
  accessKey: '7KIAIMQZ5XTQMM7XIYWA',
};

const environment = { ...prodEnv };
// const environment = {...devEnv};
//  process.env.NODE_ENV === 'production' ? {...prodEnv} : {...devEnv};

export default environment;
