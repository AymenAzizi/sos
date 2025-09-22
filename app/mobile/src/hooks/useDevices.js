import { useContext } from 'react';
import { DevicesContext } from '../contexts/DevicesContext';

export const useDevices = () => {
  return useContext(DevicesContext);
};
