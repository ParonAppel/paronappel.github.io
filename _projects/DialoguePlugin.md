---
title: Dialogue Plugin
year: 2026
stack: [UE5, C++, Slate, Custom Graph]
summary: A custom node graph for creating dialogues in Unreal Engine 5.
layout: portfoliopage
icon: /assets/projectstuff/DialoguePlugin/Icon_Dialogue.png
toc: true
order: 3

role: Solo dev
engine: Unreal Engine 5.3 - 5.6
languages: C++, Blueprints
duration: 2024, main part made in 2 months.


---

# Overview

This project was created with the main intention of me teaching myself how to do **custom node graphs** in Unreal Engine 5, and not necessarily as a project to create the best dialogue plugin.

The reasoning behind making it a dialogue plugin was that it was the most clear-cut idea for how having access to a node graph could aid in content creation. Being able to visualize a branching narrative makes it easier to create.

 It is however a plugin I have ended up having use of in **Game Jams** and in Aurora Arts' game [**Fae & Fauna**](https://store.steampowered.com/app/2363200/Fae_Fauna/){:target="_blank" rel="noopener noreferrer"} their dialogue system is based on this plugin.

---

<br>

<figure>
    <img class="bracket" preload="metadata" src="/assets/projectstuff/DialoguePlugin/GraphOverview.png">  
    <figcaption> Example Graph </figcaption>
</figure>

# How the plugin works

## The UDialogue Asset

**Before we dive into the details, I want to give an overview of how it works with broad strokes.** Each of the different nodes are just a visual representation of a UObject class called **UDialogueNodeSaveData**. These objects store relevant data such as text, speaker, options etc.

This save data is rather useless however if there isn't anything to tie them to eachother. This is were the main **UDialogue** asset comes in, it is also the asset that the user can edit in the special graph. The asset contains a few different things but the most relevant for this overview is the **UDialogueRuntimeGraph**. When the editor graph is saved this "graph" is what actually being saved down. It in turn contains the **UDialogueRuntimeNodes**

**UDialogueRuntimeNode**s are the individual points of the dialogue and which the UDialogue asset will use to process the dialogue. It contains the UDialogueSaveData and also the pins (**UDialogueRuntimePin**). These pins have the pointers to the pins on other nodes and to its owner. In the dialogue processing this is how we determine the path we should take.

<br>

## How to implement it in gameplay

There are two parts to getting the dialogue into gameplay, **the UDialogueComponent** and **the UI**. 

<figure class="float-right">
    <a href="/assets/projectstuff/DialoguePlugin/ComponentVariables.png" target="_blank" rel="noopener noreferrer">
        <img class="bracket" preload="metadata" src="/assets/projectstuff/DialoguePlugin/ComponentVariables.png">
     </a>
    <figcaption> Component variables </figcaption>
</figure>

**Let's talk about the UDialogueComponent first**. This actor component is what handles the processing of the dialogue and the interaction with the UI.

In the accordion I display the main code for how the dialogue is processed. **Please do however check out my final thoughts** since I have some opinion on how this is flawed.

<details markdown="1">
<summary> Code for Dialogue Handling </summary>

```cpp
void UDialogueComponent::OnNextDialogue(int Pin)
{
	// If there is nothing to go on to quit the dialogue
	if(!CurrentNode  || !CurrentNode->OutputPins[Pin]->Connection)
	{
		QuitDialogue();
		return;
	}
	if(!CurrentNode->OutputPins[Pin]->Connection->Owner)
	{
		QuitDialogue();
		return;
	}

	// Fetch new node
	CurrentNode = CurrentNode->OutputPins[Pin]->Connection->Owner;

	if(!CurrentNode->NodeSaveData)
		return;

	// Determine what the node should do
	if(CurrentNode->NodeSaveData->GetClass() == USimpleDialogueSaveData::StaticClass())
	{
		USimpleDialogueSaveData* saveData = Cast<USimpleDialogueSaveData>(CurrentNode->NodeSaveData);
		DialogueWidget->OnNewDialogue(saveData->CastMember, saveData->DialogueText, saveData->DialogueSound);
	}
	
	else if(CurrentNode->NodeSaveData->GetClass() == UPlayerOptionsSaveData::StaticClass())
	{
		HandlePlayerOptions();
	}
	
	else if(CurrentNode->NodeSaveData->GetClass() == UTagBranchSaveData::StaticClass())
	{
		HandleTagBranch();
	}

	else if(CurrentNode->NodeSaveData->GetClass() == UEventNodeSaveData::StaticClass())
	{
		HandleEventNode();
	}
}

```
</details>

In the handling of the dialogue the component sends events to a **UDialogueWidgetBase**. This is the base class for dialogue 

---



<br>

# The Asset Editor




## Saving and updating

---

<br>

# The Nodes

## The Simple Dialogue Node

<figure class="float-right">
    <a href="/assets/projectstuff/DialoguePlugin/SimpleDialogueNode.png" target="_blank" rel="noopener noreferrer">
        <img class="bracket" preload="metadata" src="/assets/projectstuff/DialoguePlugin/SimpleDialogueNode.png">
     </a>
    <figcaption> The Simple Dialogue Node in graph </figcaption>
</figure>

The simplest of the nodes, ment only to portray a said line and its speaker.

<br>

## The Tag Branch Node

<figure class="float-right">
    <a href="/assets/projectstuff/DialoguePlugin/TagBranchNode.png" target="_blank" rel="noopener noreferrer">
        <img class="bracket" preload="metadata" src="/assets/projectstuff/DialoguePlugin/TagBranchNode.png">
     </a>
    <figcaption> The Tag Branch Node in graph </figcaption>
</figure>

This node checks for the if the player character has certain gameplay tags in its UGameplayTagComponent (component created for this plugin) or if it hass any tags that aren't allowed to be there.

<br>

## The Player Options Node

<figure class="float-right">
    <a href="/assets/projectstuff/DialoguePlugin/PlayerOptionsNode.png" target="_blank" rel="noopener noreferrer">
        <img class="bracket" preload="metadata" src="/assets/projectstuff/DialoguePlugin/PlayerOptionsNode.png">
     </a>
    <figcaption> The Player Options Node in graph </figcaption>
</figure>

Signals to the dialogue component to await a call to continue the dialogue from the UI.


<figure class="float-right">
    <a href="/assets/projectstuff/DialoguePlugin/POMFunction.png" target="_blank" rel="noopener noreferrer">
        <img class="bracket" preload="metadata" src="/assets/projectstuff/DialoguePlugin/POMFunction.png">
     </a>
    <figcaption> Function for the modifier asset </figcaption>
</figure>

Supports having a modifier asset to check wether or not an option is available, for example if an option should only show if certain story choices have been made. If no modifier asset has been assigned it will by default show.

<br>

## The Event Node

<figure class="float-right">
    <a href="/assets/projectstuff/DialoguePlugin/DialogueAssetEvents.png" target="_blank" rel="noopener noreferrer">
        <img class="bracket" preload="metadata" src="/assets/projectstuff/DialoguePlugin/DialogueAssetEvents.png">
     </a>
    <figcaption> Events in asset details </figcaption>
</figure>

<figure class="float-right">
    <a href="/assets/projectstuff/DialoguePlugin/EventNode.png" target="_blank" rel="noopener noreferrer">
        <img class="bracket" preload="metadata" src="/assets/projectstuff/DialoguePlugin/EventNode.png">
     </a>
    <figcaption> The Event Node in graph </figcaption>
</figure>

<figure class="float-right">
    <a href="/assets/projectstuff/DialoguePlugin/EventBindings.png" target="_blank" rel="noopener noreferrer">
        <img class="bracket" preload="metadata" src="/assets/projectstuff/DialoguePlugin/EventBindings.png">
     </a>
    <figcaption> Binding to events in actor </figcaption>
</figure>

This node signals to the asset to send out one of its events. The events are created by a list of FNames in the UDialogue asset. They can then be set by either clicking the drop down on the node or by writing it manually.

If I were to re do this node I would probably look into how the default UE5 blueprint graph handles delegate creation.

In normal blueprint graphs the events can then be bound to using the event name.

<br>

## Node Ideas

If this plugin were to be viable in a more professional setting more functionality would need to be added. Some of ideas for how to extend this plugin would be to introduce more ways of branching the dialogue, for example by introducing random chance or creating a way for a normal boolean to be sent to the graph to determine wether or not the node should succeed.

Since we already handle gameplay tags it might be interesting to have a more direct way for the dialogue to set new tags instead of having to rely on the event nodes.

---

<br>

# Final Thougts

Looking back at this plugin over two years after making it brings out quite a bit of flaws in the setup and execution. But I also believe that it gave me a lot of new knowledge. The most important parts is that I now have something to work off when I want to make more advanced tools for my fellow developers. It also made me more familiar to how Unreal Engine 5 works and also how it wants us developers to develop in it. A remake of this plugin would be a fun side project to take on.

## The Flaws

Subsystem instead of commponent

Extendability

The UI setup

-