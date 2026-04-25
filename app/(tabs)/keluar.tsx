import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
  useWindowDimensions,
} from 'react-native';
import { CircleArrowUp as ArrowUpCircle, Save, Camera, FileText } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { Colors } from '@/constants/colors';
import type { JagungMasuk } from '@/types/database';
import { createKeluar, listMasuk } from '@/lib/mockStore';

export default function KeluarScreen() {
  const { width } = useWindowDimensions();
  const [masukList, setMasukList] = useState<JagungMasuk[]>([]);
  const [selectedMasukId, setSelectedMasukId] = useState('');
  const [selectedMasuk, setSelectedMasuk] = useState<JagungMasuk | null>(null);
  const [tujuan, setTujuan] = useState('');
  const [driver, setDriver] = useState('');
  const [noPolisi, setNoPolisi] = useState('');
  const [hargaPerKg, setHargaPerKg] = useState('');
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [jam, setJam] = useState(
    new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false })
  );
  const [fotoArmada, setFotoArmada] = useState('');
  const [fotoNota, setFotoNota] = useState('');
  const [keterangan, setKeterangan] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => {
    fetchMasukList();
  }, []);

  const fetchMasukList = async () => {
    const data = await listMasuk();
    setMasukList(data);
  };

  const onSelectMasuk = (id: string) => {
    setSelectedMasukId(id);
    const found = masukList.find((m) => m.id === id);
    setSelectedMasuk(found || null);
    setShowPicker(false);
  };

  const pickImage = async (type: 'armada' | 'nota') => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Info', 'Izin akses galeri diperlukan untuk upload foto.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.6,
      });

      if (!result.canceled && result.assets[0]) {
        const uri = result.assets[0].uri;
        if (type === 'armada') setFotoArmada(uri);
        else setFotoNota(uri);
      }
    } catch {
      Alert.alert('Info', 'Gagal mengambil foto. Silakan coba lagi.');
    }
  };

  const handleSubmit = useCallback(async () => {
    if (!selectedMasukId) {
      Alert.alert('Peringatan', 'Pilih data jagung masuk terlebih dahulu');
      return;
    }
    if (!tujuan.trim()) {
      Alert.alert('Peringatan', 'Tujuan pengiriman harus diisi');
      return;
    }
    if (!driver.trim()) {
      Alert.alert('Peringatan', 'Nama driver harus diisi');
      return;
    }

    setLoading(true);
    try {
      const created = await createKeluar({
        jagung_masuk_id: selectedMasukId,
        tujuan: tujuan.trim(),
        driver: driver.trim(),
        no_polisi: noPolisi.trim(),
        harga_per_kg: parseFloat(hargaPerKg) || 0,
        tanggal,
        jam,
        foto_armada: fotoArmada,
        foto_nota: fotoNota,
        keterangan: keterangan.trim(),
      });
      if (!created) throw new Error('Masuk not found');

      Alert.alert('Berhasil', 'Data jagung keluar berhasil disimpan');
      resetForm();
    } catch {
      Alert.alert('Error', 'Gagal menyimpan data. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  }, [selectedMasukId, selectedMasuk, tujuan, driver, noPolisi, hargaPerKg, tanggal, jam, fotoArmada, fotoNota, keterangan]);

  const resetForm = () => {
    setSelectedMasukId('');
    setSelectedMasuk(null);
    setTujuan('');
    setDriver('');
    setNoPolisi('');
    setHargaPerKg('');
    setTanggal(new Date().toISOString().split('T')[0]);
    setJam(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false }));
    setFotoArmada('');
    setFotoNota('');
    setKeterangan('');
  };

  const totalNilai = (selectedMasuk?.total_berat || 0) * (parseFloat(hargaPerKg) || 0);
  const contentStyle = {
    paddingHorizontal: width >= 768 ? Math.max(16, Math.floor((width - 720) / 2)) : 16,
  } as const;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <ArrowUpCircle size={28} color={Colors.white} />
          <Text style={styles.headerTitle}>Jagung Keluar</Text>
        </View>

        <View style={[styles.form, contentStyle]}>
          <Text style={styles.sectionTitle}>Pilih Data Jagung Masuk</Text>

          <TouchableOpacity
            style={styles.pickerBtn}
            onPress={() => setShowPicker(!showPicker)}
          >
            <Text style={[styles.pickerText, !selectedMasukId && { color: Colors.neutral400 }]}>
              {selectedMasuk
                ? `${selectedMasuk.nama_petani} - ${Number(selectedMasuk.total_berat).toLocaleString('id-ID')} kg`
                : 'Pilih data jagung masuk...'}
            </Text>
          </TouchableOpacity>

          {showPicker && (
            <View style={styles.pickerList}>
              {masukList.length === 0 ? (
                <Text style={styles.emptyText}>Belum ada data jagung masuk</Text>
              ) : (
                masukList.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.pickerItem,
                      selectedMasukId === item.id && styles.pickerItemActive,
                    ]}
                    onPress={() => onSelectMasuk(item.id)}
                  >
                    <Text style={styles.pickerItemName}>{item.nama_petani}</Text>
                    <Text style={styles.pickerItemDetail}>
                      {Number(item.total_berat).toLocaleString('id-ID')} kg | {item.tanggal}
                    </Text>
                  </TouchableOpacity>
                ))
              )}
            </View>
          )}

          {selectedMasuk && (
            <View style={styles.selectedBox}>
              <Text style={styles.selectedLabel}>Total Berat</Text>
              <Text style={styles.selectedValue}>
                {Number(selectedMasuk.total_berat).toLocaleString('id-ID')} kg
              </Text>
            </View>
          )}

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Data Pengiriman</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Tujuan Pengiriman *</Text>
            <TextInput
              style={styles.input}
              value={tujuan}
              onChangeText={setTujuan}
              placeholder="Masukkan tujuan pengiriman"
              placeholderTextColor={Colors.neutral400}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.field, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.label}>Driver *</Text>
              <TextInput
                style={styles.input}
                value={driver}
                onChangeText={setDriver}
                placeholder="Nama driver"
                placeholderTextColor={Colors.neutral400}
              />
            </View>
            <View style={[styles.field, { flex: 1, marginLeft: 8 }]}>
              <Text style={styles.label}>No Polisi</Text>
              <TextInput
                style={styles.input}
                value={noPolisi}
                onChangeText={setNoPolisi}
                placeholder="DD 1234 XX"
                placeholderTextColor={Colors.neutral400}
                autoCapitalize="characters"
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Harga per kg (Rp)</Text>
            <TextInput
              style={styles.input}
              value={hargaPerKg}
              onChangeText={setHargaPerKg}
              placeholder="0"
              placeholderTextColor={Colors.neutral400}
              keyboardType="decimal-pad"
            />
          </View>

          {totalNilai > 0 && (
            <View style={styles.totalBox}>
              <Text style={styles.totalLabel}>Total Nilai</Text>
              <Text style={styles.totalValue}>Rp {totalNilai.toLocaleString('id-ID')}</Text>
            </View>
          )}

          <View style={styles.row}>
            <View style={[styles.field, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.label}>Tanggal</Text>
              <TextInput
                style={styles.input}
                value={tanggal}
                onChangeText={setTanggal}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={Colors.neutral400}
              />
            </View>
            <View style={[styles.field, { flex: 1, marginLeft: 8 }]}>
              <Text style={styles.label}>Jam</Text>
              <TextInput
                style={styles.input}
                value={jam}
                onChangeText={setJam}
                placeholder="HH:MM"
                placeholderTextColor={Colors.neutral400}
              />
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Upload Foto</Text>

          <View style={styles.photoRow}>
            <TouchableOpacity
              style={styles.photoBtn}
              onPress={() => pickImage('armada')}
            >
              {fotoArmada ? (
                <Image source={{ uri: fotoArmada }} style={styles.photoPreview} />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Camera size={28} color={Colors.neutral400} />
                  <Text style={styles.photoText}>Foto Armada</Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.photoBtn}
              onPress={() => pickImage('nota')}
            >
              {fotoNota ? (
                <Image source={{ uri: fotoNota }} style={styles.photoPreview} />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <FileText size={28} color={Colors.neutral400} />
                  <Text style={styles.photoText}>Foto Nota</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Keterangan</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={keterangan}
              onChangeText={setKeterangan}
              placeholder="Catatan tambahan (opsional)"
              placeholderTextColor={Colors.neutral400}
              multiline
              numberOfLines={3}
            />
          </View>

          <TouchableOpacity
            style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            <Save size={20} color={Colors.white} />
            <Text style={styles.submitBtnText}>
              {loading ? 'Menyimpan...' : 'Simpan Data'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral50,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary600,
    paddingTop: 48,
    paddingBottom: 20,
    paddingHorizontal: 20,
    gap: 12,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.white,
  },
  form: {
    padding: 16,
    gap: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.neutral800,
    marginBottom: 8,
    marginTop: 8,
  },
  field: {
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.neutral600,
    marginBottom: 6,
  },
  input: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.neutral200,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: Colors.neutral900,
  },
  textArea: {
    minHeight: 72,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.neutral200,
    marginVertical: 12,
  },
  pickerBtn: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.neutral200,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 8,
  },
  pickerText: {
    fontSize: 15,
    color: Colors.neutral900,
  },
  pickerList: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.neutral200,
    borderRadius: 12,
    marginBottom: 12,
    maxHeight: 240,
    overflow: 'hidden',
  },
  pickerItem: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral100,
  },
  pickerItemActive: {
    backgroundColor: Colors.primary50,
  },
  pickerItemName: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.neutral800,
  },
  pickerItemDetail: {
    fontSize: 12,
    color: Colors.neutral500,
    marginTop: 2,
  },
  emptyText: {
    padding: 16,
    textAlign: 'center',
    color: Colors.neutral400,
    fontSize: 14,
  },
  selectedBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.primary50,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.primary200,
    marginBottom: 8,
  },
  selectedLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primary700,
  },
  selectedValue: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.primary700,
  },
  totalBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.success50,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.primary200,
    marginBottom: 8,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primary700,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.primary700,
  },
  photoRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  photoBtn: {
    flex: 1,
  },
  photoPlaceholder: {
    backgroundColor: Colors.neutral100,
    borderRadius: 12,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: Colors.neutral200,
    borderStyle: 'dashed',
  },
  photoText: {
    fontSize: 12,
    color: Colors.neutral400,
    fontWeight: '500',
  },
  photoPreview: {
    width: '100%',
    height: 120,
    borderRadius: 12,
    resizeMode: 'cover',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary600,
    borderRadius: 14,
    paddingVertical: 16,
    gap: 10,
    marginBottom: 40,
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.white,
  },
});
