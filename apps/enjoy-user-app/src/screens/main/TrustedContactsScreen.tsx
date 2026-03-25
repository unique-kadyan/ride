import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Modal,
  Alert,
  Switch,
} from 'react-native';

interface TrustedContact {
  id: number;
  name: string;
  phone: string;
  email?: string;
  relationship?: string;
  autoShareTrips: boolean;
  notifyOnSOS: boolean;
}

const MAX_CONTACTS = 5;

const relationshipOptions = [
  'Family',
  'Friend',
  'Spouse',
  'Parent',
  'Sibling',
  'Other',
];

export default function TrustedContactsScreen() {
  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingContact, setEditingContact] = useState<TrustedContact | null>(null);
  const [loading, setLoading] = useState(true);

  // Form state
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formRelationship, setFormRelationship] = useState('Family');
  const [formAutoShare, setFormAutoShare] = useState(false);
  const [formNotifyOnSOS, setFormNotifyOnSOS] = useState(true);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      // In production, fetch from API
      // const response = await fetch('/api/safety/contacts/userId');
      // setContacts(response.data);

      // Mock data
      setContacts([
        {
          id: 1,
          name: 'Priya Sharma',
          phone: '+91 9876543210',
          email: 'priya@email.com',
          relationship: 'Spouse',
          autoShareTrips: true,
          notifyOnSOS: true,
        },
        {
          id: 2,
          name: 'Rahul Kumar',
          phone: '+91 9876543211',
          relationship: 'Parent',
          autoShareTrips: false,
          notifyOnSOS: true,
        },
      ]);
    } catch (error) {
      console.log('Error fetching contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormName('');
    setFormPhone('');
    setFormEmail('');
    setFormRelationship('Family');
    setFormAutoShare(false);
    setFormNotifyOnSOS(true);
    setEditingContact(null);
  };

  const openAddModal = () => {
    if (contacts.length >= MAX_CONTACTS) {
      Alert.alert(
        'Limit Reached',
        `You can only add up to ${MAX_CONTACTS} trusted contacts.`
      );
      return;
    }
    resetForm();
    setShowAddModal(true);
  };

  const openEditModal = (contact: TrustedContact) => {
    setEditingContact(contact);
    setFormName(contact.name);
    setFormPhone(contact.phone);
    setFormEmail(contact.email || '');
    setFormRelationship(contact.relationship || 'Family');
    setFormAutoShare(contact.autoShareTrips);
    setFormNotifyOnSOS(contact.notifyOnSOS);
    setShowAddModal(true);
  };

  const saveContact = async () => {
    if (!formName.trim() || !formPhone.trim()) {
      Alert.alert('Error', 'Name and phone number are required.');
      return;
    }

    try {
      if (editingContact) {
        // Update existing contact
        // await fetch(`/api/safety/contacts/${editingContact.id}`, {...});
        setContacts(prev =>
          prev.map(c =>
            c.id === editingContact.id
              ? {
                  ...c,
                  name: formName,
                  phone: formPhone,
                  email: formEmail,
                  relationship: formRelationship,
                  autoShareTrips: formAutoShare,
                  notifyOnSOS: formNotifyOnSOS,
                }
              : c
          )
        );
      } else {
        // Add new contact
        // await fetch('/api/safety/contacts', {...});
        const newContact: TrustedContact = {
          id: Date.now(),
          name: formName,
          phone: formPhone,
          email: formEmail || undefined,
          relationship: formRelationship,
          autoShareTrips: formAutoShare,
          notifyOnSOS: formNotifyOnSOS,
        };
        setContacts(prev => [...prev, newContact]);
      }

      setShowAddModal(false);
      resetForm();
    } catch (error) {
      Alert.alert('Error', 'Failed to save contact. Please try again.');
    }
  };

  const deleteContact = (contactId: number) => {
    Alert.alert(
      'Delete Contact',
      'Are you sure you want to remove this trusted contact?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // await fetch(`/api/safety/contacts/${contactId}`, { method: 'DELETE' });
              setContacts(prev => prev.filter(c => c.id !== contactId));
            } catch (error) {
              Alert.alert('Error', 'Failed to delete contact.');
            }
          },
        },
      ]
    );
  };

  const toggleAutoShare = async (contact: TrustedContact) => {
    try {
      // In production, call API to update
      setContacts(prev =>
        prev.map(c =>
          c.id === contact.id ? { ...c, autoShareTrips: !c.autoShareTrips } : c
        )
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to update preference.');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header Info */}
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Trusted Contacts</Text>
          <Text style={styles.headerDescription}>
            These contacts will be notified when you trigger SOS or share your trip.
            You can add up to {MAX_CONTACTS} contacts.
          </Text>
        </View>

        {/* Contacts List */}
        {contacts.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>*</Text>
            <Text style={styles.emptyTitle}>No trusted contacts yet</Text>
            <Text style={styles.emptyDescription}>
              Add contacts who should be notified in case of emergency.
            </Text>
          </View>
        ) : (
          contacts.map(contact => (
            <View key={contact.id} style={styles.contactCard}>
              <TouchableOpacity
                style={styles.contactMain}
                onPress={() => openEditModal(contact)}
              >
                <View style={styles.contactAvatar}>
                  <Text style={styles.contactInitial}>{contact.name[0]}</Text>
                </View>
                <View style={styles.contactInfo}>
                  <Text style={styles.contactName}>{contact.name}</Text>
                  <Text style={styles.contactPhone}>{contact.phone}</Text>
                  {contact.relationship && (
                    <Text style={styles.contactRelationship}>
                      {contact.relationship}
                    </Text>
                  )}
                </View>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => deleteContact(contact.id)}
                >
                  <Text style={styles.deleteButtonText}>X</Text>
                </TouchableOpacity>
              </TouchableOpacity>

              <View style={styles.contactSettings}>
                <View style={styles.settingRow}>
                  <View style={styles.settingInfo}>
                    <Text style={styles.settingLabel}>Auto-share trips</Text>
                    <Text style={styles.settingDescription}>
                      Automatically share trip when ride starts
                    </Text>
                  </View>
                  <Switch
                    value={contact.autoShareTrips}
                    onValueChange={() => toggleAutoShare(contact)}
                    trackColor={{ false: '#d1d5db', true: '#93c5fd' }}
                    thumbColor={contact.autoShareTrips ? '#2563eb' : '#f3f4f6'}
                  />
                </View>

                <View style={styles.settingRow}>
                  <View style={styles.settingInfo}>
                    <Text style={styles.settingLabel}>Notify on SOS</Text>
                    <Text style={styles.settingDescription}>
                      Receive alert when SOS is triggered
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.sosIndicator,
                      contact.notifyOnSOS && styles.sosIndicatorActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.sosIndicatorText,
                        contact.notifyOnSOS && styles.sosIndicatorTextActive,
                      ]}
                    >
                      {contact.notifyOnSOS ? 'ON' : 'OFF'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Add Contact Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.addButton,
            contacts.length >= MAX_CONTACTS && styles.addButtonDisabled,
          ]}
          onPress={openAddModal}
        >
          <Text style={styles.addButtonText}>
            + Add Trusted Contact ({contacts.length}/{MAX_CONTACTS})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Add/Edit Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingContact ? 'Edit Contact' : 'Add Trusted Contact'}
              </Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Text style={styles.modalCloseButton}>X</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm}>
              <Text style={styles.inputLabel}>Name *</Text>
              <TextInput
                style={styles.input}
                value={formName}
                onChangeText={setFormName}
                placeholder="Enter contact name"
              />

              <Text style={styles.inputLabel}>Phone Number *</Text>
              <TextInput
                style={styles.input}
                value={formPhone}
                onChangeText={setFormPhone}
                placeholder="+91 9876543210"
                keyboardType="phone-pad"
              />

              <Text style={styles.inputLabel}>Email (Optional)</Text>
              <TextInput
                style={styles.input}
                value={formEmail}
                onChangeText={setFormEmail}
                placeholder="email@example.com"
                keyboardType="email-address"
              />

              <Text style={styles.inputLabel}>Relationship</Text>
              <View style={styles.relationshipOptions}>
                {relationshipOptions.map(option => (
                  <TouchableOpacity
                    key={option}
                    style={[
                      styles.relationshipOption,
                      formRelationship === option &&
                        styles.relationshipOptionActive,
                    ]}
                    onPress={() => setFormRelationship(option)}
                  >
                    <Text
                      style={[
                        styles.relationshipOptionText,
                        formRelationship === option &&
                          styles.relationshipOptionTextActive,
                      ]}
                    >
                      {option}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.formToggle}>
                <View style={styles.toggleInfo}>
                  <Text style={styles.toggleLabel}>Auto-share trips</Text>
                  <Text style={styles.toggleDescription}>
                    Automatically share trip status with this contact
                  </Text>
                </View>
                <Switch
                  value={formAutoShare}
                  onValueChange={setFormAutoShare}
                  trackColor={{ false: '#d1d5db', true: '#93c5fd' }}
                  thumbColor={formAutoShare ? '#2563eb' : '#f3f4f6'}
                />
              </View>

              <View style={styles.formToggle}>
                <View style={styles.toggleInfo}>
                  <Text style={styles.toggleLabel}>Notify on SOS</Text>
                  <Text style={styles.toggleDescription}>
                    Alert this contact when you trigger SOS
                  </Text>
                </View>
                <Switch
                  value={formNotifyOnSOS}
                  onValueChange={setFormNotifyOnSOS}
                  trackColor={{ false: '#d1d5db', true: '#fca5a5' }}
                  thumbColor={formNotifyOnSOS ? '#ef4444' : '#f3f4f6'}
                />
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowAddModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={saveContact}>
                <Text style={styles.saveButtonText}>
                  {editingContact ? 'Save Changes' : 'Add Contact'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  scrollView: {
    flex: 1,
  },
  headerInfo: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  headerDescription: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  emptyState: {
    alignItems: 'center',
    padding: 48,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  contactCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  contactMain: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  contactAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  contactInitial: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  contactPhone: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  contactRelationship: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fef2f2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonText: {
    color: '#ef4444',
    fontSize: 14,
    fontWeight: '600',
  },
  contactSettings: {
    padding: 12,
    backgroundColor: '#f9fafb',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  settingInfo: {
    flex: 1,
    marginRight: 12,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  settingDescription: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  sosIndicator: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
  },
  sosIndicatorActive: {
    backgroundColor: '#fef2f2',
  },
  sosIndicatorText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
  },
  sosIndicatorTextActive: {
    color: '#ef4444',
  },
  footer: {
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  addButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  addButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  modalCloseButton: {
    fontSize: 18,
    color: '#6b7280',
  },
  modalForm: {
    padding: 20,
    maxHeight: 400,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    marginBottom: 16,
  },
  relationshipOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  relationshipOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    marginRight: 8,
    marginBottom: 8,
  },
  relationshipOptionActive: {
    backgroundColor: '#2563eb',
  },
  relationshipOptionText: {
    fontSize: 14,
    color: '#374151',
  },
  relationshipOptionTextActive: {
    color: '#fff',
  },
  formToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  toggleInfo: {
    flex: 1,
    marginRight: 12,
  },
  toggleLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#111827',
  },
  toggleDescription: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginRight: 8,
    backgroundColor: '#f3f4f6',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginLeft: 8,
    backgroundColor: '#2563eb',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
