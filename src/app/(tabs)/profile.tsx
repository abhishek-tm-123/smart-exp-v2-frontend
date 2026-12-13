import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  Bell,
  CircleDollarSign,
  KeyRound,
  LogOut,
  Pencil,
  ShieldCheck,
} from 'lucide-react-native';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useExpenses } from '@/context/ExpenseContext';

import * as SecureStore from 'expo-secure-store';

export default function ProfileScreen() {
  const { profile, updateProfile, logout } = useExpenses();
  const [editVisible, setEditVisible] = useState(false);
  const [name, setName] = useState(profile.name);
  
  const [email, setEmail] = useState(profile.email);
  const [passwordModal, setPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');

  // const initials = profile.name
  //   .split(' ')
  //   .map((p) => p[0])
  //   .join('')
  //   .toUpperCase()
  //   .slice(0, 2);

  const openEdit = () => {
    setName(profile.name);
    
    setEmail(profile.email);
    setEditVisible(true);
  };

  const saveProfile = () => {
    updateProfile({
      name: name.trim() || profile.name,
      
      email: email.trim() || profile.email,
    });
    setEditVisible(false);
  };

  const handleLogout = async() => {
    logout()
    router.replace('/login' as never);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Profile</Text>

        {/* User Info */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{'SX'}</Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.name}>{profile.name}</Text>
            
            <Text style={styles.email}>{profile.email}</Text>
          </View>
          <Pressable style={styles.editBtn} onPress={openEdit}>
            <Pencil size={16} color={Colors.green} />
          </Pressable>
        </View>

        {/* Settings */}
        <Text style={styles.sectionTitle}>Settings</Text>
        <View style={styles.settingsCard}>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <CircleDollarSign size={18} color={Colors.green} />
              <Text style={styles.settingLabel}>Currency</Text>
            </View>
            <Text style={styles.settingValue}>{profile.currency}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Bell size={18} color={Colors.amber} />
              <Text style={styles.settingLabel}>Notifications</Text>
            </View>
            <Switch
              value={profile.notificationsEnabled}
              onValueChange={(val) =>
                updateProfile({ notificationsEnabled: val })
              }
              trackColor={{ false: Colors.line, true: Colors.greenDark }}
              thumbColor={
                profile.notificationsEnabled ? Colors.green : Colors.dim
              }
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <ShieldCheck size={18} color={Colors.dim} />
              <Text style={styles.settingLabel}>Security</Text>
            </View>
            <Text style={styles.settingValue}>Local Device</Text>
          </View>

          <View style={styles.divider} />

          <Pressable
            style={styles.settingRow}
            onPress={() => setPasswordModal(true)}
          >
            <View style={styles.settingLeft}>
              <KeyRound size={18} color={Colors.dim} />
              <Text style={styles.settingLabel}>Change Password</Text>
            </View>
            <Text style={styles.settingAction}>Update</Text>
          </Pressable>
        </View>

        {/* Logout */}
        <Pressable style={styles.logoutBtn} onPress={handleLogout}>
          <LogOut size={18} color={Colors.red} />
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={editVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit Profile</Text>

            <Text style={styles.modalLabel}>Name</Text>
            <TextInput
              style={styles.modalInput}
              value={name}
              onChangeText={setName}
              placeholderTextColor={Colors.dim}
            />

            

            <Text style={styles.modalLabel}>Email</Text>
            <TextInput
              style={styles.modalInput}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholderTextColor={Colors.dim}
            />

            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelBtn}
                onPress={() => setEditVisible(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.saveBtn} onPress={saveProfile}>
                <Text style={styles.saveText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Change Password Modal */}
      <Modal visible={passwordModal} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Change Password</Text>
            <Text style={styles.modalLabel}>New Password</Text>
            <TextInput
              style={styles.modalInput}
              secureTextEntry
              placeholder="••••••••"
              placeholderTextColor={Colors.dim}
              value={newPassword}
              onChangeText={setNewPassword}
            />
            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelBtn}
                onPress={() => {
                  setNewPassword('');
                  setPasswordModal(false);
                }}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={styles.saveBtn}
                onPress={() => {
                  setNewPassword('');
                  setPasswordModal(false);
                }}
              >
                <Text style={styles.saveText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: Spacing.md,
    paddingBottom: 40,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 26,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.line,
    marginBottom: Spacing.lg,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.greenDark,
    borderWidth: 1,
    borderColor: Colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    color: Colors.green,
  },
  userInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  name: {
    fontFamily: Fonts.bold,
    fontSize: 18,
    color: Colors.text,
  },
  handle: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.green,
  },
  email: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.dim,
    marginTop: 2,
  },
  editBtn: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.line,
  },
  sectionTitle: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  settingsCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.line,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  settingLabel: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: Colors.text,
  },
  settingValue: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.dim,
  },
  settingAction: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: Colors.green,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.line,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.red,
  },
  logoutText: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: Colors.red,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  modalCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.line,
  },
  modalTitle: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  modalLabel: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.dim,
    marginBottom: 4,
  },
  modalInput: {
    backgroundColor: Colors.bg,
    borderRadius: Radius.input,
    borderWidth: 1,
    borderColor: Colors.line,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.sm,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.line,
  },
  cancelText: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.dim,
  },
  saveBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: Radius.pill,
    backgroundColor: Colors.green,
  },
  saveText: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: Colors.bg,
  },
});
