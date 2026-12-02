'use client';

import type { ChordsSection } from '../tabs';
import ChordBasics from './ChordBasics';
import ChordBuilder from './ChordBuilder';
import ChordInversions from './ChordInversions';
import ChordTypes from './ChordTypes';
import ChordVoicing from './ChordVoicing';

/** Los paneles de acordes siguen montados y solo se oculta el que no toca, para conservar lo elegido en cada uno. */
export default function ChordsWorkspace({ section }: { section: ChordsSection }) {
    return (
        <>
            <div hidden={section !== 'explore'}><ChordBuilder /></div>
            <div hidden={section !== 'basics'}><ChordBasics /></div>
            <div hidden={section !== 'types'}><ChordTypes /></div>
            <div hidden={section !== 'inversions'}><ChordInversions /></div>
            <div hidden={section !== 'voicing'}><ChordVoicing /></div>
        </>
    );
}