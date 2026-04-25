import { useState, useCallback } from 'react';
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
} from 'react-native';
import { Plus, Trash2, Save, CircleArrowDown as ArrowDownCircle } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { Colors } from '@/constants/colors';

type KarungItem = { id: string; berat: string };

export default function MasukScreen() {
  const [namaPetani, setNamaPetani] = useState('');
  const [noHp, setNoHp] = useState('');
  const [alamat, setAlamat] = useState('');
  const [kadarAir, setKadarAir] = useState('');
  const [juruCatat, setJuruCatat] = useState('');
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [jam, setJam] = useState(
    new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false })
  );
  const [karungList, setKarungList] = useState<KarungItem[]>([{ id: '1', berat: '' }]);
  const [loading, setLoading] = useState(false);

  const totalBerat = karungList.reduce((sum, k) => sum + (parseFloat(k.berat) || 0), 0);

  const addKarung = () => {
    setKarungList([...karungList, { id: Date.now().toString(), berat: '' }]);
  };

  const removeKarung = (id: string) => {
    if (karungList.length <= 1) return;
    setKarungList(karungList.filter((k) => k.id !== id));
  };

  const updateKarung = (id: string, value: string) => {
    setKarungList(karungList.map((k) => (k.id === id ? { ...k, berat: value } : k)));
  };

  const handleSubmit = useCallback(async () => {
    if (!namaPetani.trim()) {
      Alert.alert('Peringatan', 'Nama petani harus diisi');
      return;
    }
    if (!juruCatat.trim()) {
      Alert.alert('Peringatan', 'Juru catat harus diisi');
      return;
    }
    if (totalBerat <= 0) {
      Alert.alert('Peringatan', 'Berat karung harus diisi');
      return;
    }

    setLoading(true);
    try {
      const { data: masukData, error: masukError } = await supabase
        .from('jagung_masuk')
        .insert({
          nama_petani: namaPetani.trim(),
          no_hp: noHp.trim(),
          alamat: alamat.trim(),
          kadar_air: parseFloat(kadarAir) || 0,
          juru_catat: juruCatat.trim(),
          tanggal,
          jam,
          total_berat: totalBerat,
        })
        .select()
        .single();

      if (masukError) throw masukError;

      const karungInserts = karungList
        .filter((k) => parseFloat(k.berat) > 0)
        .map((k) => ({
          jagung_masuk_id: masukData.id,
          berat: parseFloat(k.berat),
        }));

      if (karungInserts.length > 0) {
        const { error: karungError } = await supabase.from('karung').insert(karungInserts);
        if (karungError) throw karungError;
      }

      Alert.alert('Berhasil', 'Data jagung masuk berhasil disimpan');
      resetForm();
    } catch (err) {
      Alert.alert('Error', 'Gagal menyimpan data. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  }, [namaPetani, noHp, alamat, kadarAir, juruCatat, tanggal, jam, karungList, totalBerat]);

  const resetForm = () => {
    setNamaPetani('');
    setNoHp('');
    setAlamat('');
    setKadarAir('');
    setJuruCatat('');
    setTanggal(new Date().toISOString().split('T')[0]);
    setJam(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false }));
    setKarungList([{ id: '1', berat: '' }]);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <ArrowDownCircle size={28} color={Colors.white} />
          <Text style={styles.headerTitle}>Jagung Masuk</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.sectionTitle}>Data Petani</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Nama Petani *</Text>
            <TextInput
              style={styles.input}
              value={namaPetani}
              onChangeText={setNamaPetani}
              placeholder="Masukkan nama petani"
              placeholderTextColor={Colors.neutral400}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>No HP</Text>
            <TextInput
              style={styles.input}
              value={noHp}
              onChangeText={setNoHp}
              placeholder="08xxxxxxxxxx"
              placeholderTextColor={Colors.neutral400}
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Alamat</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={alamat}
              onChangeText={setAlamat}
              placeholder="Alamat petani"
              placeholderTextColor={Colors.neutral400}
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.field, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.label}>Kadar Air (%)</Text>
              <TextInput
                style={styles.input}
                value={kadarAir}
                onChangeText={setKadarAir}
                placeholder="0"
                placeholderTextColor={Colors.neutral400}
                keyboardType="decimal-pad"
              />
            </View>
            <View style={[styles.field, { flex: 1, marginLeft: 8 }]}>
              <Text style={styles.label}>Juru Catat *</Text>
              <TextInput
                style={styles.input}
                value={juruCatat}
                onChangeText={setJuruCatat}
                placeholder="Nama pencatat"
                placeholderTextColor={Colors.neutral400}
              />
            </View>
          </View>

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

          <Text style={styles.sectionTitle}>Daftar Karung</Text>

          {karungList.map((karung, index) => (
            <View key={karung.id} style={styles.karungRow}>
              <Text style={styles.karungNumber}>{index + 1}</Text>
              <TextInput
                style={[styles.input, { flex: 1, marginHorizontal: 8 }]}
                value={karung.berat}
                onChangeText={(val) => updateKarung(karung.id, val)}
                placeholder="Berat (kg)"
                placeholderTextColor={Colors.neutral400}
                keyboardType="decimal-pad"
              />
              <Text style={styles.karungUnit}>kg</Text>
              {karungList.length > 1 && (
                <TouchableOpacity
                  style={styles.removeBtn}
                  onPress={() => removeKarung(karung.id)}
                >
                  <Trash2 size={18} color={Colors.error500} />
                </TouchableOpacity>
              )}
            </View>
          ))}

          <TouchableOpacity style={styles.addKarungBtn} onPress={addKarung}>
            <Plus size={18} color={Colors.primary600} />
            <Text style={styles.addKarungText}>Tambah Karung</Text>
          </TouchableOpacity>

          <View style={styles.totalBox}>
            <Text style={styles.totalLabel}>Total Berat</Text>
            <Text style={styles.totalValue}>{totalBerat.toLocaleString('id-ID')} kg</Text>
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
  karungRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  karungNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primary100,
    color: Colors.primary700,
    fontWeight: '700',
    fontSize: 13,
    textAlign: 'center',
    textAlignVertical: 'center',
    lineHeight: 28,
  },
  karungUnit: {
    fontSize: 14,
    color: Colors.neutral500,
    fontWeight: '500',
    width: 28,
  },
  removeBtn: {
    padding: 6,
    marginLeft: 4,
  },
  addKarungBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderWidth: 1.5,
    borderColor: Colors.primary300,
    borderStyle: 'dashed',
    borderRadius: 12,
    gap: 8,
    marginBottom: 16,
  },
  addKarungText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary600,
  },
  totalBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.primary50,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.primary200,
    marginBottom: 20,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primary700,
  },
  totalValue: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.primary700,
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
