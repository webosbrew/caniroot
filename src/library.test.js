import {describe, it} from 'node:test';
import {DeviceExploitAvailabilities, DeviceModel, DeviceModelName} from "./library.js";
import * as assert from "node:assert";

describe('DeviceExploitAvailabilities', {only: true}, () => {
  it('should find for a valid OTA ID', () => {
    assert.ok(DeviceExploitAvailabilities.byOTAID('HE_DTV_W20L_AFAAJAAA'));
    assert.ok(DeviceExploitAvailabilities.byOTAID('HE_DTV_W12L_AFAAJAAA') === undefined);
  });

  it('should find same machine with different broadcast region', () => {
    const missingOtaId = 'HE_DTV_W22H_AFADJAPU';
    assert.ok(DeviceExploitAvailabilities.byOTAID(missingOtaId, undefined, true) === undefined);
    assert.ok(DeviceExploitAvailabilities.byOTAID(missingOtaId, undefined, false));
  });

  it('should report LH600T.AAU hardware ID as similar (no exact entry)', () => {
    // 49LH600T-TB reports HE_DTV_W16R_AFAABABA (#131); only the sibling
    // HE_DTV_W16R_AFAAABAA entry exists, so exact lookup misses and the
    // prefix fallback is what the website shows as "similar".
    const reportedOtaId = 'HE_DTV_W16R_AFAABABA';
    assert.strictEqual(DeviceExploitAvailabilities.byOTAID(reportedOtaId, undefined, true), undefined);
    const fallback = DeviceExploitAvailabilities.byOTAID(reportedOtaId);
    assert.ok(fallback);
    assert.strictEqual(fallback.otaId, 'HE_DTV_W16R_AFAAABAA');
    assert.deepEqual(fallback.mvpd?.latest, {version: '05.70.50', release: '3.4.3-6213', codename: 'dreadlocks-digya'});
    assert.strictEqual(fallback.rootmytv?.patched?.version, '05.70.35');
  });

  it('should find correct availability for specified codename', () => {
    assert.ok(DeviceExploitAvailabilities.byOTAID('HE_DTV_W22O_AFABATAA', 'mullet'));
    assert.ok(DeviceExploitAvailabilities.byOTAID('HE_DTV_W22O_AFABATAA', 'number1'));
    assert.ok(DeviceExploitAvailabilities.byOTAID('HE_DTV_W22O_AFABATAA', 'ombre'));
  })
});

describe('DeviceModel', {only: true}, () => {
  it('should parse LG TV models', () => {
    assert.strictEqual(DeviceModelName.parse('ART90E6QA').series, 'ART90');
    assert.strictEqual(DeviceModelName.parse('ART90E6QA').class, 'ART');
    assert.strictEqual(DeviceModelName.parse('65NANO86VPA').series, 'NANO86');
    assert.strictEqual(DeviceModelName.parse('65NANO86VPA').class, 'NANO');
    assert.strictEqual(DeviceModelName.parse('OLED65A1PUA').series, 'OLEDA1');
    assert.strictEqual(DeviceModelName.parse('OLED65A1PUA').class, 'OLED');
    assert.strictEqual(DeviceModelName.parse('43LF6300-UA').series, 'LF63');
    assert.strictEqual(DeviceModelName.parse('43LF6300-UA').class, 'TV');
    assert.strictEqual(DeviceModelName.parse('OLED65W7V.AEE').series, 'OLEDW7');
    assert.strictEqual(DeviceModelName.parse('OLED65W7V.AEE').suffix, '.AEE');
    assert.strictEqual(DeviceModelName.parse('55SM8100PJB').tdd, 'PJB');
    assert.strictEqual(DeviceModelName.parse('OLED55C3PJA.AJLG').suffix, '.AJLG');
    assert.strictEqual(DeviceModelName.parse('OLED55C3PJA.AJLG').series, 'OLEDC3');
    assert.strictEqual(DeviceModelName.parse('105UC9.AHK').size, 105);
    assert.strictEqual(DeviceModelName.parse('42LX3QKNA').series, 'LX3Q');
    assert.strictEqual(DeviceModelName.parse('55LX1TPSA').series, 'LX1T');
    assert.strictEqual(DeviceModelName.parse('75QNED7SSQA.AWH').class, 'QNED');
    assert.strictEqual(DeviceModelName.parse('75QNED7SSQA.AWH').series, 'QNED7S');
    assert.strictEqual(DeviceModelName.parse('OLEDG4').series, 'OLEDG4');
  });

  it('should parse LG MicroLED (MRGB) models', () => {
    assert.strictEqual(DeviceModelName.parse('50MRGB85BCA.AHKG').series, 'MRGB85');
    assert.strictEqual(DeviceModelName.parse('50MRGB85BCA.AHKG').class, 'MicroLED');
    assert.strictEqual(DeviceModelName.parse('50MRGB85BCA.AHKG').size, 50);
    assert.strictEqual(DeviceModelName.parse('50MRGB85BCA.AHKG').tdd, 'BCA');
    assert.strictEqual(DeviceModelName.parse('50MRGB85BCA.AHKG').suffix, '.AHKG');
    assert.strictEqual(DeviceModelName.parse('50MRGB85BCA.AHKG').simple, 'MRGB85BCA');
    assert.strictEqual(DeviceModelName.parse('50MRGB85BCA.AHKG').sized, '50MRGB85BCA');
    // Three-digit size
    assert.strictEqual(DeviceModelName.parse('100MRGB95BU.AUS').size, 100);
    assert.strictEqual(DeviceModelName.parse('100MRGB95BU.AUS').series, 'MRGB95');
    assert.strictEqual(DeviceModelName.parse('100MRGB95BU.AUS').tdd, 'BU');
    // No suffix
    assert.strictEqual(DeviceModelName.parse('65MRGB86BKA').series, 'MRGB86');
    assert.strictEqual(DeviceModelName.parse('65MRGB86BKA').suffix, undefined);
    assert.strictEqual(DeviceModelName.parse('65MRGB86BKA').tdd, 'BKA');
  });

  it('should parse LG NU/NA1C models', () => {
    assert.strictEqual(DeviceModelName.parse('55NA1C80ANA').series, 'NA1C');
    assert.strictEqual(DeviceModelName.parse('55NA1C80ANA').size, 55);
    assert.strictEqual(DeviceModelName.parse('55NA1C80ANA').tdd, 'ANA');
    assert.strictEqual(DeviceModelName.parse('55NA1C80ANA').simple, 'NA1C80ANA');
    assert.strictEqual(DeviceModelName.parse('50NU700BPUA.ACC').series, 'NU70');
    assert.strictEqual(DeviceModelName.parse('50NU700BPUA.ACC').tdd, 'PUA');
    assert.strictEqual(DeviceModelName.parse('50NU700BPUA.ACC').suffix, '.ACC');
    assert.strictEqual(DeviceModelName.parse('50NU700BPUA.ACC').simple, 'NU700BPUA');
    // Letter in the series number (NU8E0)
    assert.strictEqual(DeviceModelName.parse('43NU8E0B3LA.AEK').series, 'NU8E');
    assert.strictEqual(DeviceModelName.parse('43NU8E0B3LA.AEK').simple, 'NU8E0B3LA');
    assert.strictEqual(DeviceModelName.parse('43NU8E0B3LA.AEK').sized, '43NU8E0B3LA');
    // QN1C must not be mistaken for QNED
    assert.strictEqual(DeviceModelName.parse('55QN1C70BKA').series, 'QN1C');
    assert.strictEqual(DeviceModelName.parse('55QN1C70BKA').simple, 'QN1C70BKA');
    assert.strictEqual(DeviceModelName.parse('55QN1C70BKA').tdd, 'BKA');
  });

  it('should fail on incomplete LG TV models', () => {
    assert.strictEqual(DeviceModelName.parse('OLED'), undefined);
    assert.strictEqual(DeviceModelName.parse('QNED'), undefined);
    assert.strictEqual(DeviceModelName.parse('OLEDG'), undefined);
    assert.strictEqual(DeviceModelName.parse('QNED9'), undefined);
    assert.strictEqual(DeviceModelName.parse('LX'), undefined);
    assert.strictEqual(DeviceModelName.parse('UN3'), undefined);
  });

  it('should fail on non-LG TV models', () => {
    assert.strictEqual(DeviceModelName.parse('UA43AU7000KXXM'), undefined);
    assert.strictEqual(DeviceModelName.parse('AB1234'), undefined);
    assert.strictEqual(DeviceModelName.parse('ABCD'), undefined);
  });

  it('should find the model', {only: true}, () => {
    assert.strictEqual(DeviceModel.find('55SM8100PJB').broadcast, 'arib');
    assert.strictEqual(DeviceModel.find('SM8100PJB').machine, 'm16p3');
    assert.deepEqual(DeviceModel.find('43UN7340PVC').regions, ['AE', 'AU', 'NZ', 'SA', 'ZA']);
    assert.strictEqual(DeviceModel.find('43UJ750V').series, 'UJ75');
    assert.strictEqual(DeviceModel.find('55LB7200').series, 'LB72');
    assert.strictEqual(DeviceModel.find('55SK7900PLA').series, 'SK79');
    assert.strictEqual(DeviceModel.find('43UH668V-ZA').series, 'UH66');
    assert.strictEqual(DeviceModel.find('105UC9.AHK').series, 'UC9');
    assert.strictEqual(DeviceModel.find('UM7380PJA').model, 'UM7380PJE');
    assert.strictEqual(DeviceModel.find('UM7380PJ').model, 'UM7380PJE');
    assert.strictEqual(DeviceModel.find('OLED55B6D.AHK').model, 'OLEDB6D');
    assert.strictEqual(DeviceModel.find('55LX1TPSA').codename, 'ombre');
    assert.strictEqual(DeviceModel.find('UK6540PTA').codename, 'goldilocks');
  });

  it('should match QNED/NANO models accurately', () => {
    assert.strictEqual(DeviceModel.find('50NANO766QA').otaId, 'HE_DTV_W22P_AFADATAA');
    assert.ok(DeviceModel.find('NANO75SQA.ATR').regions.indexOf('IN') >= 0);
    assert.strictEqual(DeviceModel.find('NANO75SQA.ATR').model, 'NANO75SQA');

    assert.ok(!DeviceModel.find('QNED85'));
    assert.strictEqual(DeviceModel.find('QNED85UQA').codename, 'mullet');
  });

  it('should treat same model with different region as similar', () => {
    assert.ok(DeviceModelName.parse('NANO806PA')._similarModel('NANO809PA'));
    assert.ok(!DeviceModelName.parse('NANO916NA')._similarModel('NANO916PA'));

    assert.ok(DeviceModelName.parse('QNED90TAA')._similarModel('QNED90TJA'));
  });

  it('should find a variant', () => {
    const c2 = DeviceModel.find('OLEDC2PUA');
    assert.ok(c2);
    assert.ok(c2.variant((v) => v.codename === 'mullet'));
    assert.ok(c2.variant((v) => v.codename === 'number1'));
  });

  it('should find by series', () => {
    assert.ok(DeviceModel.find('UC9700'));
    assert.ok(DeviceModel.find('SM8100'));

    assert.ok(DeviceModel.findAll('SM8100').length);
    assert.ok(DeviceModel.findAll('OLEDG3').length);
    assert.ok(DeviceModel.findAll('UK6540PTA').length);
  });

  it('should find by strict match', () => {
    // Newer model with last 3 digits should ignore the suffix
    assert.strictEqual(DeviceModel.find('UM7340PVA.ANR', true).model, 'UM7340PVA');
    assert.ok(DeviceModel.find('UM7340PVA', true));

    // Older models should match the suffix
    assert.strictEqual(DeviceModel.find('OLED55C7D.AEU', true).model, 'OLEDC7D');
    assert.strictEqual(DeviceModel.find('OLED55C7D', true), undefined);
  });

  it('should return record for known models', {only: true}, () => {
    assert.ok(DeviceModel.all);
  });
});
