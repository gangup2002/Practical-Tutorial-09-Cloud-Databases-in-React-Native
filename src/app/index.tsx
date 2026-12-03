
import { useEffect, useMemo, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { Ionicons } from "@expo/vector-icons";

import {
  addItem,
  deleteItem,
  ItemStatus,
  LostFoundItem,
  subscribeToItems,
  toggleItemStatus,
  updateItem,
} from "../../services/itemService";

type FilterOption = "All" | ItemStatus;

export default function HomeScreen() {

  const [items, setItems] = useState<LostFoundItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [filter, setFilter] = useState<FilterOption>("All");

  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [contact, setContact] = useState("");
  const [status, setStatus] = useState<ItemStatus>("Lost");

  const [submitting, setSubmitting] = useState(false);

  // Subscribe to real-time Firestore updates
  useEffect(() => {
    const unsubscribe = subscribeToItems(
      (data) => {
        setItems(data);
        setLoading(false);
      },
      (error) => {
        console.error("Firestore Listener Error:", error);
        Alert.alert("Error", "Could not sync with Firebase.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Filter items
  const filteredItems = useMemo(() => {
    if (filter === "All") return items;

    return items.filter((item) => item.status === filter);
  }, [items, filter]);

  // Count lost and found items
  const lostCount = items.filter(
    (item) => item.status === "Lost"
  ).length;

  const foundCount = items.filter(
    (item) => item.status === "Found"
  ).length;

  // Reset form and open new item modal
  const openCreateModal = () => {
    setEditingId(null);
    setTitle("");
    setLocation("");
    setContact("");
    setStatus("Lost");
    setModalVisible(true);
  };

  // Open edit modal
  const openEditModal = (item: LostFoundItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setLocation(item.location);
    setContact(item.contact);
    setStatus(item.status);
    setModalVisible(true);
  };

  // Save item to Firestore
  const handleSave = async () => {
    if (!title.trim() || !location.trim() || !contact.trim()) {
      Alert.alert("Missing Fields", "Please fill in all fields.");
      return;
    }

    try {
      setSubmitting(true);

      if (editingId) {
        await updateItem(editingId, {
          title,
          location,
          contact,
          status,
        });
      } else {
        await addItem({
          title,
          location,
          contact,
          status,
        });
      }

      setModalVisible(false);

      setEditingId(null);
      setTitle("");
      setLocation("");
      setContact("");
      setStatus("Lost");

    } catch (error) {
      console.error("Save Error:", error);
      Alert.alert("Error", "Failed to save item to Firebase.");
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle Lost / Found status
  const handleToggleStatus = async (item: LostFoundItem) => {
    try {
      await toggleItemStatus(item.id, item.status);
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Could not update item status.");
    }
  };

  // Delete item with confirmation
  const handleDelete = (item: LostFoundItem) => {
    Alert.alert(
      "Delete Notice",
      `Are you sure you want to delete "${item.title}"?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteItem(item.id);
            } catch (error) {
              console.error(error);
              Alert.alert("Error", "Could not delete item.");
            }
          },
        },
      ]
    );
  };

  // Render each item
  const renderItem = ({ item }: { item: LostFoundItem }) => {

    const isLost = item.status === "Lost";

    return (
      <View style={styles.itemCard}>

        <View style={styles.cardHeader}>
          <Text style={styles.itemTitle}>{item.title}</Text>

          <View
            style={[
              styles.statusBadge,
              isLost ? styles.lostBadge : styles.foundBadge,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                isLost ? styles.lostText : styles.foundText,
              ]}
            >
              {item.status}
            </Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="location-outline" size={16} color="#64748b" />
          <Text style={styles.infoText}>{item.location}</Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="call-outline" size={16} color="#64748b" />
          <Text style={styles.infoText}>{item.contact}</Text>
        </View>

        <View style={styles.cardActions}>

          <Pressable
            style={styles.toggleButton}
            onPress={() => handleToggleStatus(item)}
          >
            <Ionicons
              name="checkmark-circle-outline"
              size={15}
              color="#2563eb"
            />
            <Text style={styles.toggleText}>
              {isLost ? "Mark as Found" : "Mark as Lost"}
            </Text>
          </Pressable>

          <View style={styles.rightActions}>

            <Pressable
              style={styles.iconButton}
              onPress={() => openEditModal(item)}
            >
              <Ionicons name="create-outline" size={19} color="#64748b" />
            </Pressable>

            <Pressable
              style={styles.iconButton}
              onPress={() => handleDelete(item)}
            >
              <Ionicons name="trash-outline" size={19} color="#ef4444" />
            </Pressable>

          </View>
        </View>

      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      {/* Dashboard Header */}
      <View style={styles.header}>

        <View>
          <Text style={styles.headerTitle}>Campus Lost & Found</Text>
          <Text style={styles.headerSubtitle}>
            Live Cloud Sync via Firebase
          </Text>
        </View>

        <Pressable
          style={styles.addButton}
          onPress={openCreateModal}
        >
          <Ionicons name="add" size={21} color="#ffffff" />
          <Text style={styles.addButtonText}>Post</Text>
        </Pressable>

      </View>

      {/* Summary Cards */}
      <View style={styles.summaryContainer}>

        <View style={[styles.summaryCard, styles.lostSummary]}>
          <Text style={styles.summaryNumber}>{lostCount}</Text>
          <Text style={styles.summaryLabel}>Lost Items</Text>
        </View>

        <View style={[styles.summaryCard, styles.foundSummary]}>
          <Text style={[styles.summaryNumber, { color: "#16a34a" }]}>
            {foundCount}
          </Text>
          <Text style={styles.summaryLabel}>Found Items</Text>
        </View>

      </View>

      {/* Filter Buttons */}
      <View style={styles.filterContainer}>

        {(["All", "Lost", "Found"] as FilterOption[]).map((option) => (

          <Pressable
            key={option}
            style={[
              styles.filterButton,
              filter === option && styles.activeFilter,
            ]}
            onPress={() => setFilter(option)}
          >
            <Text
              style={[
                styles.filterText,
                filter === option && styles.activeFilterText,
              ]}
            >
              {option}
            </Text>
          </Pressable>

        ))}

      </View>

      {/* Item List */}
      {loading ? (

        <ActivityIndicator
          size="large"
          color="#2563eb"
          style={{ marginTop: 50 }}
        />

      ) : (

        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons
                name="cloud-done-outline"
                size={55}
                color="#cbd5e1"
              />
              <Text style={styles.emptyTitle}>No items posted yet</Text>
              <Text style={styles.emptySubtitle}>
                Tap + Post to add the first notice to Firebase.
              </Text>
            </View>
          }
        />

      )}

      {/* Add / Edit Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >

        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >

          <View style={styles.modalContent}>

            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingId ? "Edit Notice" : "Post New Notice"}
              </Text>

              <Pressable onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={23} color="#64748b" />
              </Pressable>
            </View>

            <Text style={styles.inputLabel}>Status</Text>

            <View style={styles.statusSelector}>

              <Pressable
                style={[
                  styles.statusOption,
                  status === "Lost" && styles.selectedLost,
                ]}
                onPress={() => setStatus("Lost")}
              >
                <Text
                  style={[
                    styles.optionText,
                    status === "Lost" && styles.selectedOptionText,
                  ]}
                >
                  Lost
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.statusOption,
                  status === "Found" && styles.selectedFound,
                ]}
                onPress={() => setStatus("Found")}
              >
                <Text
                  style={[
                    styles.optionText,
                    status === "Found" && styles.selectedOptionText,
                  ]}
                >
                  Found
                </Text>
              </Pressable>

            </View>

            <Text style={styles.inputLabel}>Item Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter item name"
              value={title}
              onChangeText={setTitle}
            />

            <Text style={styles.inputLabel}>Location</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter location"
              value={location}
              onChangeText={setLocation}
            />

            <Text style={styles.inputLabel}>Contact Number</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter contact number"
              keyboardType="phone-pad"
              value={contact}
              onChangeText={setContact}
            />

            <Pressable
              style={[
                styles.publishButton,
                submitting && { opacity: 0.6 },
              ]}
              onPress={handleSave}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.publishText}>
                  {editingId ? "Update Notice" : "Publish to Cloud"}
                </Text>
              )}
            </Pressable>

          </View>

        </KeyboardAvoidingView>

      </Modal>

    </SafeAreaView>
  );
}

// Styles
const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
  },

  headerTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#1e293b",
  },

  headerSubtitle: {
    fontSize: 11,
    color: "#94a3b8",
    marginTop: 3,
  },

  addButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2563eb",
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 10,
  },

  addButtonText: {
    color: "#ffffff",
    fontWeight: "600",
    marginLeft: 3,
  },

  summaryContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 18,
  },

  summaryCard: {
    flex: 1,
    alignItems: "center",
    padding: 15,
    borderRadius: 12,
  },

  lostSummary: {
    backgroundColor: "#fff1f2",
  },

  foundSummary: {
    backgroundColor: "#f0fdf4",
  },

  summaryNumber: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#dc2626",
  },

  summaryLabel: {
    fontSize: 11,
    color: "#64748b",
    marginTop: 3,
  },

  filterContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 9,
    marginBottom: 15,
  },

  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "#f1f5f9",
  },

  activeFilter: {
    backgroundColor: "#172554",
  },

  filterText: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "600",
  },

  activeFilterText: {
    color: "#ffffff",
  },

  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 30,
    flexGrow: 1,
  },

  itemCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  itemTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1e293b",
    flex: 1,
  },

  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
  },

  lostBadge: {
    backgroundColor: "#fff1f2",
  },

  foundBadge: {
    backgroundColor: "#dcfce7",
  },

  statusText: {
    fontSize: 10,
    fontWeight: "bold",
  },

  lostText: {
    color: "#dc2626",
  },

  foundText: {
    color: "#16a34a",
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 7,
    gap: 7,
  },

  infoText: {
    fontSize: 12,
    color: "#64748b",
  },

  cardActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 9,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },

  toggleButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  toggleText: {
    fontSize: 11,
    color: "#2563eb",
    fontWeight: "600",
  },

  rightActions: {
    flexDirection: "row",
    gap: 10,
  },

  iconButton: {
    padding: 5,
  },

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 100,
  },

  emptyTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#475569",
    marginTop: 12,
  },

  emptySubtitle: {
    fontSize: 11,
    color: "#94a3b8",
    marginTop: 5,
    textAlign: "center",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },

  modalContent: {
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    paddingBottom: 30,
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },

  modalTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1e293b",
  },

  inputLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 7,
    marginTop: 12,
  },

  statusSelector: {
    flexDirection: "row",
    gap: 10,
  },

  statusOption: {
    flex: 1,
    padding: 11,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 9,
    alignItems: "center",
  },

  selectedLost: {
    backgroundColor: "#dc2626",
    borderColor: "#dc2626",
  },

  selectedFound: {
    backgroundColor: "#16a34a",
    borderColor: "#16a34a",
  },

  optionText: {
    color: "#475569",
    fontWeight: "600",
    fontSize: 12,
  },

  selectedOptionText: {
    color: "#ffffff",
  },

  input: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 13,
    color: "#1e293b",
  },

  publishButton: {
    backgroundColor: "#2563eb",
    borderRadius: 9,
    padding: 13,
    alignItems: "center",
    marginTop: 22,
  },

  publishText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "bold",
  },

});
