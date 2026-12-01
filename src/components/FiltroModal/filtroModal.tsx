
import React, { useState } from 'react';
import { Modal, View, Text, StyleSheet, TextInput, Pressable } from 'react-native';
import { fonts } from '@/styles/globalStyles';
import type { filtros } from '@/services/eventoService';

interface FiltroModalProps {
  visivel: boolean;
  onFechar: () => void;
  onAplicar: (filtros: filtros) => void;
}

export default function FiltroModal({ visivel, onFechar, onAplicar }: FiltroModalProps) {
  const [localizacao, setLocalizacao] = useState('');
  const [precoMax, setPrecoMax] = useState('');

  function aplicarFiltros() {
    onAplicar({
      localizacao: localizacao.trim() || undefined,
      precoMax: precoMax.trim() ? Number(precoMax.replace(',', '.')) : undefined,
    });
  }

  function limparFiltros() {
    setLocalizacao('');
    setPrecoMax('');
    onAplicar({});
  }

  return (
    <Modal
      visible={visivel}
      transparent
      animationType="fade"
      onRequestClose={onFechar}
    >
      <View style={styles.fundoModal}>
        <View style={styles.conteudo}>
          <View>
            <View style={styles.container}>
              <Text style={styles.titleFiltro}>Filtros:</Text>
            </View>

            <View style={styles.containerFiltro}>
              <Text style={styles.textFiltro}>Preço Máximo</Text>

              <View style={[styles.inputPrecoContainer, { marginBottom: 16 }]}>
                <Text style={styles.prefixoPreco}>R$</Text>
                <TextInput
                  style={styles.inputPreco}
                  placeholder="Preço Máximo"
                  placeholderTextColor="#B0B0B0"
                  keyboardType="numeric"
                  value={precoMax}
                  onChangeText={setPrecoMax}
                />
              </View>

              <Text style={styles.textFiltro}>Estado/Cidade</Text>

              <TextInput
                style={styles.formInput}
                placeholder="Estado/Cidade"
                placeholderTextColor="#B0B0B0"
                value={localizacao}
                onChangeText={setLocalizacao}
              />
            </View>
          </View>

          <View style={styles.containerBtn}>
            <Pressable
              style={styles.btnAplicar}
              onPress={aplicarFiltros}
            >
              <Text style={styles.btnTexto}>Aplicar Filtros</Text>
            </Pressable>

            <Pressable style={styles.btnLimpar} onPress={limparFiltros}>
              <Text style={styles.textLimpar}>Limpar Filtros</Text>
            </Pressable>

            <Pressable style={styles.btnFechar} onPress={onFechar}>
              <Text style={styles.textLimpar}>Cancelar</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundoModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  conteudo: {
    backgroundColor: '#fffcf6',
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    paddingTop: 24,
    paddingBottom: 32,
    borderRadius: 4,
  },
  container: {
    marginBottom: 24,
  },
  titleFiltro: {
    fontFamily: fonts.caprasimo,
    fontSize: 22,
    color: '#000000',
  },
  containerFiltro: {
    paddingHorizontal: 10,
  },
  textFiltro: {
    fontFamily: fonts.dmSans,
    fontSize: 13,
    color: '#1a1a1a',
    marginBottom: 6,
  },
  inputPrecoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    backgroundColor: '#FFFAFA',
    borderColor: '#3f3f3f',
    borderWidth: 1,
    borderRadius: 2,
    paddingHorizontal: 12,
    height: 44,
  },
  prefixoPreco: {
    fontFamily: fonts.dmSansMedium,
    fontSize: 13,
    color: '#1a1a1a',
    marginRight: 10,
  },
  inputPreco: {
    flex: 1,
    fontFamily: fonts.dmSans,
    fontSize: 13,
    color: '#1a1a1a',
  },
  formInput: {
    width: '100%',
    backgroundColor: '#FFFAFA',
    borderColor: '#3f3f3f',
    borderWidth: 1,
    borderRadius: 2,
    paddingLeft: 36,
    paddingRight: 12,
    height: 44,
    fontFamily: fonts.dmSans,
    fontSize: 13,
    color: '#1a1a1a',
  },
  containerBtn: {
    alignItems: 'center',
    paddingHorizontal: 10,
    marginTop: 28,
  },
  btnAplicar: {
    width: '100%',
    backgroundColor: '#632B2E',
    borderColor: '#3f3f3f',
    borderWidth: 1,
    borderRadius: 2,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnTexto: {
    fontFamily: fonts.caprasimo,
    fontSize: 18,
    color: '#FFFFFF',
  },
  btnLimpar: {
    marginTop: 22,
    paddingVertical: 6,
  },
  btnFechar: {
    marginTop: 4,
    paddingVertical: 6,
  },
  textLimpar: {
    fontFamily: fonts.caprasimo,
    fontSize: 15,
    color: '#000000',
  },
});
