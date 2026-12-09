import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { CreditsContent } from '@/app/account/credits';
import { PlansContent } from '@/app/account/plans';
import { AccountScreen } from '@/components/AccountScreen';
import { AddScreenDialog } from '@/components/AddScreenDialog';
import { Button } from '@/components/Button';
import { DialogPage } from '@/components/DialogPage';
import { ModalHeader } from '@/components/ModalHeader';
import { Peek, type PeekName } from '@/components/Peek';
import { QuickGuide } from '@/components/QuickGuide';
import { ScreenshotUpload } from '@/components/ScreenshotUpload';
import { StateCard } from '@/components/StateCard';
import { NewProjectContent } from '@/app/projects/new';
import { TemplatesContent } from '@/app/templates';
import { StatusNotice } from '@/components/StatusNotice';
import { BriefPanel, ReflectPanel, RevisePanel } from '@/components/WorkspacePanels';
import { ToolHoverPreview } from '@/components/ToolHoverPreview';
import { peekArt, size, statusRunning } from '@/tokens';

/** Local-only visual review. Never grants a session, sends email, or changes an account. */
export function AnimationReview() {
  const [page, setPage] = useState<'gallery' | 'credits' | 'plans' | 'account' | 'templates' | 'setup'>('gallery');
  const [dialog, setDialog] = useState<PeekName | 'add' | 'guide' | null>(null);
  const [account, setAccount] = useState<PeekName>('mateNewPassword');
  const [burst, setBurst] = useState(0);
  const [changed, setChanged] = useState('');
  const [nextCheck, setNextCheck] = useState('');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [failSave, setFailSave] = useState(false);
  const names = Object.keys(peekArt) as PeekName[];
  const close = () => setDialog(null);
  return (
    <View className="flex-1 bg-paper">
      <View className="flex-row flex-wrap items-center gap-12 border-b border-border bg-white px-24 py-12">
        <Text className="font-semibold text-labelUi text-ink">Local animation review</Text>
        <Button label="All animations" size="sm" variant="secondary" onPress={() => setPage('gallery')} />
        <Button label="Credits" size="sm" variant="secondary" onPress={() => setPage('credits')} />
        <Button label="Plans" size="sm" variant="secondary" onPress={() => setPage('plans')} />
        <Button label="Templates" size="sm" variant="secondary" onPress={() => setPage('templates')} />
        <Button label="New project" size="sm" variant="secondary" onPress={() => setPage('setup')} />
        <Button label="New password" size="sm" variant="secondary" onPress={() => { setAccount('mateNewPassword'); setPage('account'); }} />
        <Button label="Add screen dialog" size="sm" variant="secondary" onPress={() => setDialog('add')} />
        <Button label="Quick guide" size="sm" variant="secondary" onPress={() => setDialog('guide')} />
        <Link href="/privacy" className="font-medium text-labelUi text-ink">Privacy</Link>
        <Link href="/terms" className="font-medium text-labelUi text-ink">Terms</Link>
      </View>
      {page === 'credits' ? <CreditsContent /> : page === 'plans' ? <PlansContent /> : page === 'templates' ? <TemplatesContent /> : page === 'setup' ? <NewProjectContent userId={null} /> : page === 'account' ? (
        <AccountScreen title="Choose a new password" subtitle="Use at least 8 characters." icon="edit" art={{ peek: account }}>
          <Text className="font-regular text-body text-secondaryText">Visual preview only. No credentials are entered or changed.</Text>
        </AccountScreen>
      ) : (
        <ScrollView contentContainerClassName="gap-48 px-32 pt-48 pb-64">
          <Text className="font-bold text-title text-ink">Figma animation review</Text>
          <Text className="font-regular text-body text-secondaryText">Bodies meet the top edge. Props may overlap the card, with mouths visible above them.</Text>
          <Text className="font-bold text-heading text-ink">Rare states</Text>
          <View className="flex-row flex-wrap gap-24">
            <StateCard art="notFound" title="This page isn’t here." body="The link may be old, or the page moved. Your projects are where you left them." primary={{ label: 'Go to My projects', onPress: () => {} }} secondary={{ label: 'Contact us', onPress: () => {} }} note="Error 404 · even Opus couldn’t find it" />
            <StateCard art="private" title="This project is private." body="Only the person who made it can open it. Ask them to share it, or start your own project." primary={{ label: 'Go to My projects', onPress: () => {} }} secondary={{ label: 'Start a project', onPress: () => {} }} note="Projects stay private to the person who made them." />
          </View>
          <View className="self-start rounded-16 bg-white p-24" style={{ width: size.dialog }}>
            <ScreenshotUpload state="stopped" />
          </View>
          <Text className="font-bold text-heading text-ink">Workspace panels</Text>
          <View className="flex-row items-start gap-40 pt-64">
            <View style={{ width: size.panel }}>
              <BriefPanel title="The café brief" audience="Students and staff ordering between classes." goal="Help someone find pickup times and order fast." />
            </View>
            <View style={{ width: size.panel }}>
              <RevisePanel example starting="v2" lead="Change one thing, then save it as a new version." file={{ name: 'cafe-v3.png', meta: 'PNG · 1.2 MB' } as never} onSource={() => {}} onUpload={() => {}} onTips={() => {}} onWhy={() => {}} />
            </View>
            <View style={{ width: size.panel }}>
              {/* Revise · Awaiting update: no new screenshot yet, so Mate is thinking. */}
              <RevisePanel example={false} starting="v2 · Selected" lead="Keep what works and change one thing toward: find pickup times fast." file={null} onSource={() => {}} onUpload={() => {}} onTips={() => {}} onWhy={() => {}} />
            </View>
            <View style={{ width: size.panel }}>
              {/* Own-work Reflect with a pretend save (no database here): the confetti plays only after it succeeds. */}
              <ReflectPanel
                example={false}
                takeaway={null}
                onTakeaway={() => {}}
                onNotes={() => {}}
                onBack={() => {}}
                changed={changed}
                onChanged={setChanged}
                next={nextCheck}
                onNext={setNextCheck}
                error={saveError}
                onFinish={async () => {
                  setSaveError(null);
                  setBurst(0);
                  await new Promise((r) => setTimeout(r, 300));
                  if (failSave) return setSaveError('Couldn’t save. Check your connection, then press Finish again.');
                  setBurst((b) => b + 1);
                }}
                celebrate={burst > 0}
                key={burst}
              />
              <Pressable onPress={() => setFailSave((f) => !f)}>
                <Text className="font-regular text-caption text-secondaryText">Pretend save: {failSave ? 'fails' : 'works'} (tap to switch)</Text>
              </Pressable>
            </View>
            <View style={{ width: statusRunning.width }}>
              <StatusNotice state="running" actionLabel="Hide" />
            </View>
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
