import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Image,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Deal from '../../../assets/clipart1396548.png'; // Assuming valid image path
import FollowUp from '../../../assets/follow.png'; // Assuming valid image path
import Dashboard from '../../../assets/home.png'; // Placeholder, replace with actual image
import Resources from '../../../assets/online.png'; // Placeholder, replace with actual image
import Activities from '../../../assets/growth.png'; // Placeholder, replace with actual image
import Settings from '../../../assets/setting.png'; // Placeholder, replace with actual image
import { Navigation } from 'react-native-navigation';
import { ComponentIds } from '../../../constants';
import BulkAssign from '../../../assets/icons8-batch-assign-100.png';
import doctor from '../../../assets/doctors.png';
import FieldActivities from '../../../assets/growth.png';
import Location from '../../../assets/gps.png'
import password from '../../../assets/eye.png'


import { store } from '../../../redux/store';
import { ROLE_CRM, ROLE_CRO, ROLE_FSO, ROLE_SM } from '../../../constants/constant';

// Define colors for consistent theming
const COLORS = {
  primary: '#4CAF50',
  background: '#FFF',
  text: '#333333',
  backgroundPage: 'green',
  secondaryText: 'green',
  border: '#E0E0E0',
  textPage: '#fff',
};

const MoreList = () => {
  const webAdminRole = store.getState().auth.data.web_admin_role;
  const handleNavigation = (screenName, title) => {
    Navigation.push(ComponentIds.MoreList, {
      component: {
        name: screenName,
        options: {
          topBar: {
            title: {
              text: title,
              color: COLORS.textPage,
              fontSize: 20,
              fontWeight: '600',
            },
            background: {
              color: COLORS.backgroundPage,
            },
          },
        },
      },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <View style={styles.headerContainer}>
        {/* <Text style={styles.header}>More Options</Text> */}
      </View>
      <View style={styles.listContainer}>
        {webAdminRole === ROLE_CRM && (
          <>


            {/* Bulk Assign */}
            <TouchableOpacity
              style={styles.item}
              onPress={() =>
                handleNavigation(ComponentIds.BulkAssign, 'Bulk Assign')
              }
              activeOpacity={0.7}>
              <View style={styles.itemContent}>
                <Image source={BulkAssign} style={styles.icon} />
                <Text style={styles.itemText}>Bulk Assign</Text>
                <Icon
                  name="chevron-right"
                  size={24}
                  color={COLORS.primary}
                  style={styles.chevron}
                />
              </View>
            </TouchableOpacity>
            {/* Cro Assignment */}
            <TouchableOpacity
              style={styles.item}
              onPress={() =>
                handleNavigation(ComponentIds.CroDashboard, 'Cro Assignment')
              }
              activeOpacity={0.7}>
              <View style={styles.itemContent}>
                <Image source={Dashboard} style={styles.icon} />
                <Text style={styles.itemText}>Cro Assignment</Text>
                <Icon
                  name="chevron-right"
                  size={24}
                  color={COLORS.primary}
                  style={styles.chevron}
                />
              </View>
            </TouchableOpacity>
            {/* Doctor Dashboard */}
            <TouchableOpacity
              style={styles.item}
              onPress={() =>
                handleNavigation(ComponentIds.DoctorInfo, 'Doctor Dashboard')
              }
              activeOpacity={0.7}>
              <View style={styles.itemContent}>
                <Image source={doctor} style={styles.icon} />
                <Text style={styles.itemText}>Doctor Dashboard</Text>
                <Icon
                  name="chevron-right"
                  size={24}
                  color={COLORS.primary}
                  style={styles.chevron}
                />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.item}
              onPress={() =>
                handleNavigation(ComponentIds.ChangePassword, 'Change Password')
              }
              activeOpacity={0.7}>
              <View style={styles.itemContent}>
                <Image source={password} style={styles.icon} />
                <Text style={styles.itemText}>Change Password</Text>
                <Icon
                  name="chevron-right"
                  size={24}
                  color={COLORS.primary}
                  style={styles.chevron}
                />
              </View>
            </TouchableOpacity>
          </>
        )}

        {webAdminRole === ROLE_CRO && (
          <>
            {/* Cro Assignment */}
            {/* <TouchableOpacity
              style={styles.item}
              onPress={() =>
                handleNavigation(ComponentIds.CroDashboard, 'Cro Assignment')
              }
              activeOpacity={0.7}>
              <View style={styles.itemContent}>
                <Image source={Dashboard} style={styles.icon} />
                <Text style={styles.itemText}>Cro Assignment</Text>
                <Icon
                  name="chevron-right"
                  size={24}
                  color={COLORS.primary}
                  style={styles.chevron}
                />
              </View>
            </TouchableOpacity> */}

            {/* Bulk Assign */}
            {/* <TouchableOpacity
              style={styles.item}
              onPress={() =>
                handleNavigation(ComponentIds.BulkAssign, 'Bulk Assign')
              }
              activeOpacity={0.7}>
              <View style={styles.itemContent}>
                <Image source={BulkAssign} style={styles.icon} />
                <Text style={styles.itemText}>Bulk Assign</Text>
                <Icon
                  name="chevron-right"
                  size={24}
                  color={COLORS.primary}
                  style={styles.chevron}
                />
              </View>
            </TouchableOpacity> */}

            <TouchableOpacity
              style={styles.item}
              onPress={() =>
                handleNavigation(ComponentIds.ChangePassword, 'Change Password')
              }
              activeOpacity={0.7}>
              <View style={styles.itemContent}>
                <Image source={password} style={styles.icon} />
                <Text style={styles.itemText}>Change Password</Text>
                <Icon
                  name="chevron-right"
                  size={24}
                  color={COLORS.primary}
                  style={styles.chevron}
                />
              </View>
            </TouchableOpacity>
          </>
        )}

        {(webAdminRole === ROLE_SM) && (
          <>
            {/* Field Activities */}
            <TouchableOpacity
              style={styles.item}
              onPress={() =>
                handleNavigation(
                  ComponentIds.FieldActivities,
                  'Field Activities',
                )
              }
              activeOpacity={0.7}>
              <View style={styles.itemContent}>
                <Image source={FieldActivities} style={styles.icon} />
                <Text style={styles.itemText}>Field Activities</Text>
                <Icon
                  name="chevron-right"
                  size={24}
                  color={COLORS.primary}
                  style={styles.chevron}
                />
              </View>
            </TouchableOpacity>

            {/* Doctor Dashboard */}
            <TouchableOpacity
              style={styles.item}
              onPress={() =>
                handleNavigation(ComponentIds.DoctorInfo, 'Doctor Dashboard')
              }
              activeOpacity={0.7}>
              <View style={styles.itemContent}>
                <Image source={doctor} style={styles.icon} />
                <Text style={styles.itemText}>Doctor Dashboard</Text>
                <Icon
                  name="chevron-right"
                  size={24}
                  color={COLORS.primary}
                  style={styles.chevron}
                />
              </View>
            </TouchableOpacity>
            {/* <TouchableOpacity
              style={styles.item}
              onPress={() =>
                handleNavigation(ComponentIds.LocationTrackerScreen, 'LocationTrackerScreen')
              }
              activeOpacity={0.7}>
              <View style={styles.itemContent}>
                <Image source={Location} style={styles.icon} />
                <Text style={styles.itemText}>Location Tracker</Text>
                <Icon
                  name="chevron-right"
                  size={24}
                  color={COLORS.primary}
                  style={styles.chevron}
                />
              </View>
            </TouchableOpacity> */}
            <TouchableOpacity
              style={styles.item}
              onPress={() =>
                handleNavigation(ComponentIds.ChangePassword, 'Change Password')
              }
              activeOpacity={0.7}>
              <View style={styles.itemContent}>
                <Image source={password} style={styles.icon} />
                <Text style={styles.itemText}>Change Password</Text>
                <Icon
                  name="chevron-right"
                  size={24}
                  color={COLORS.primary}
                  style={styles.chevron}
                />
              </View>
            </TouchableOpacity>
          </>
        )}
        {webAdminRole === ROLE_FSO && (
          <>
            {/* Field Activities */}
            <TouchableOpacity
              style={styles.item}
              onPress={() =>
                handleNavigation(
                  ComponentIds.FieldActivities,
                  'Field Activities',
                )
              }
              activeOpacity={0.7}>
              <View style={styles.itemContent}>
                <Image source={FieldActivities} style={styles.icon} />
                <Text style={styles.itemText}>Field Activities</Text>
                <Icon
                  name="chevron-right"
                  size={24}
                  color={COLORS.primary}
                  style={styles.chevron}
                />
              </View>
            </TouchableOpacity>
            {/* <TouchableOpacity
              style={styles.item}
              onPress={() =>
                handleNavigation(ComponentIds.LocationTrackerScreen, 'LocationTrackerScreen')
              }
              activeOpacity={0.7}>
              <View style={styles.itemContent}>
                <Image source={Location} style={styles.icon} />
                <Text style={styles.itemText}>Location Tracker</Text>
                <Icon
                  name="chevron-right"
                  size={24}
                  color={COLORS.primary}
                  style={styles.chevron}
                />
              </View>
            </TouchableOpacity> */}
            <TouchableOpacity
              style={styles.item}
              onPress={() =>
                handleNavigation(ComponentIds.ChangePassword, 'Change Password')
              }
              activeOpacity={0.7}>
              <View style={styles.itemContent}>
                <Image source={password} style={styles.icon} />
                <Text style={styles.itemText}>Change Password</Text>
                <Icon
                  name="chevron-right"
                  size={24}
                  color={COLORS.primary}
                  style={styles.chevron}
                />
              </View>
            </TouchableOpacity>
          </>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerContainer: {
    padding: 26,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  header: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  item: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginVertical: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  itemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  icon: {
    width: 40,
    height: 40,
    marginRight: 16,
    color: '#a5d6a7',
  },
  itemText: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  chevron: {
    marginLeft: 8,
  },
});

export default MoreList;
