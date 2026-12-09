import { Link } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { CreditsContent } from '@/app/account/credits';
import { PlansContent } from '@/app/account/plans';
import { AccountScreen } from '@/components/AccountScreen';
import { AddScreenDialog } from '@/components/AddScreenDialog';
import { Button } from '@/components/Button';
import { DialogPage } from '@/components/DialogPage';
import { ModalHeader } from '@/components/ModalHeader';
import { Peek, type PeekName } from '@/components/Peek';
import { QuickGuide } from '@/components/QuickGuide';
import { TemplateHello } from '@/components/TemplateHello';
import { ToolHoverPreview } from '@/components/ToolHoverPreview';
import { peekArt, size } from '@/tokens';

/** Local-only visual review. Never grants a session, sends email, or changes an account. */
export function AnimationReview() {
  const [page, setPage] = useState<'gallery' | 'credits' | 'plans' | 'account'>('gallery');
  const [dialog, setDialog] = useState<PeekName | 'add' | 'guide' | null>(null);
  const [account, setAccount] = useState<PeekName>('mateNewPassword');
  const names = Object.keys(peekArt) as PeekName[];
  const close = () => setDialog(null);
  return (
    <View className="flex-1 bg-paper">
      <View className="flex-row flex-wrap items-center gap-12 border-b border-border bg-white px-24 py-12">
        <Text className="font-semibold text-labelUi text-ink">Local animation review</Text>
        <Button label="All animations" size="sm" variant="secondary" onPress={() => setPage('gallery')} />
        <Button label="Credits" size="sm" variant="secondary" onPress={() => setPage('credits')} />
        <Button label="Plans" size="sm" variant="secondary" onPress={() => setPage('plans')} />
        <Button label="New password" size="sm" variant="secondary" onPress={() => { setAccount('mateNewPassword'); setPage('account'); }} />
        <Button label="Add screen dialog" size="sm" variant="secondary" onPress={() => setDialog('add')} />
        <Button label="Quick guide" size="sm" variant="secondary" onPress={() => setDialog('guide')} />
        <Link href="/privacy" className="font-medium text-labelUi text-ink">Privacy</Link>
        <Link href="/terms" className="font-medium text-labelUi text-ink">Terms</Link>
      </View>
      {page === 'credits' ? <CreditsContent /> : page === 'plans' ? <PlansContent /> : page === 'account' ? (
        <AccountScreen title="Choose a new password" subtitle="Use at least 8 characters." icon="edit" art={{ peek: account }}>
          <Text className="font-regular text-body text-secondaryText">Visual preview only. No credentials are entered or changed.</Text>
        </AccountScreen>
      ) : (
        <ScrollView contentContainerClassName="gap-48 px-32 pt-48 pb-64">
          <Text className="font-bold text-title text-ink">Figma animation review</Text>
          <Text className="font-regular text-body text-secondaryText">Bodies meet the top edge. Props may overlap the card, with mouths visible above them.</Text>
          <Text className="font-bold text-heading text-ink">Practice templates hello</Text>
          <View className="self-start pt-64">
            <Text className="font-bold text-pageTitle text-ink">Room to make it yours.</Text>
            <TemplateHello />
          </View>
          <Text className="font-bold text-heading text-ink">Tool hover previews</Text>
          <View className="gap-64 pt-64">
            {(['critique', 'compare', 'tutorials'] as const).map((t) => (
              // Each card sits at its own top inside the tools panel, so give every row room for the lowest one.
              <View key={t} style={{ height: size.toolPreviewHeight + size.toolPreviewTopTutorials, marginLeft: -size.toolPreviewLeft }}>
                <ToolHoverPreview tool={t} />
              </View>
            ))}
          </View>
          <View className="flex-row flex-wrap gap-40 pt-64">
            {names.map(name => (
              <View key={name} className="mb-96 gap-16 rounded-24 border border-border bg-white p-24" style={{ width: size.dialogSmall }}>
                <Peek name={name} place={name.includes('Critique') ? 'toast' : ['mateContent', 'matePeekDown', 'mateThinking', 'mateWink'].includes(name) ? 'panel' : 'dialog'} />
                <Text className="font-semibold text-cardTitle text-ink">{name}</Text>
                <Text className="font-regular text-body text-secondaryText">Top edge alignment preview</Text>
                <Button label="Open dialog" size="sm" variant="secondary" onPress={() => setDialog(name)} />
              </View>
            ))}
          </View>
        </ScrollView>
      )}
      <AddScreenDialog visible={dialog === 'add'} onClose={close} onChoose={() => {}} onDropFile={() => {}} />
      <QuickGuide visible={dialog === 'guide'} onClose={close} />
      <DialogPage visible={dialog !== null && dialog !== 'add' && dialog !== 'guide'} onClose={close} peek={dialog === 'add' || dialog === 'guide' ? null : dialog}>
        <View className="gap-24 p-24">
          <ModalHeader title="Character placement review" onClose={close} />
          <Text className="font-regular text-body text-secondaryText">{dialog}</Text>
          <Button label="Done" size="sm" onPress={close} />
        </View>
      </DialogPage>
    </View>
  );
}
